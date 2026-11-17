<?php

namespace App\Http\Controllers;

use App\Domain\Fines\FinePaymentOverview;
use App\Domain\Fines\FineReports;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Symfony\Component\HttpFoundation\StreamedResponse;

final class FineCsvController
{
    public function __invoke(Request $request, FineReports $reports, FinePaymentOverview $payments): StreamedResponse
    {
        $reports->validateRequest($request);
        $request->validate(['report' => 'sometimes|required|in:students,fines', 'view' => 'nullable|in:current,history']);
        $students = $request->input('report', 'fines') === 'students';
        abort_if($students && $request->input('view') === 'history', 422, 'Student payment exports cover the current semester.');
        $query = $students ? $payments->rosterQuery($request) : $reports->recordsQuery($request);
        $headers = $students
            ? ['Student ID', 'Student name', 'Year level', 'Section', 'Payment status', 'Outstanding (PHP)', 'Collected (PHP)']
            : ['Fine ID', 'Student ID', 'Student name', 'Year level', 'Section', 'Violation', 'Amount (PHP)', 'Status', 'Date issued', 'Date settled', 'Academic year', 'Semester'];
        $filename = ($students ? 'student-payments' : 'fines-'.$request->input('view', 'current')).'-'.now()->format('Y-m-d').'.csv';

        return response()->streamDownload(function () use ($query, $headers, $students) {
            $output = fopen('php://output', 'wb');
            fwrite($output, "\xEF\xBB\xBF");
            fputcsv($output, $headers, ',', '"', '');
            $date = fn ($value) => $value ? Carbon::parse($value)->format('Y-m-d') : '';
            $money = fn ($value) => number_format((float) $value, 2, '.', '');
            $labels = ['unpaid' => 'Unpaid', 'paid' => 'Paid in full', 'waived' => 'Waived only', 'no_fines' => 'No fines'];
            foreach ($query->lazy(500) as $row) {
                $cells = $students
                    ? [$row->student_number, $row->name, $row->year_level, $row->section, $labels[$row->payment_status], $money($row->outstanding), $money($row->collected)]
                    : [$row->id, $row->student_number, $row->name, $row->year_level, $row->section, $row->violation, $money($row->amount), ucfirst($row->status), $date($row->issued_on), $date($row->settled_on), $row->academic_year, $row->semester];
                fputcsv($output, array_map($this->safeCell(...), $cells), ',', '"', '');
            }
            fclose($output);
        }, $filename, ['Content-Type' => 'text/csv; charset=UTF-8', 'Cache-Control' => 'private, no-store, max-age=0', 'Pragma' => 'no-cache', 'X-Content-Type-Options' => 'nosniff']);
    }

    private function safeCell(mixed $value): string
    {
        $value = (string) ($value ?? '');

        return preg_match('/^[\s\x00-\x1F]*[=+@-]/u', $value) ? "'".$value : $value;
    }
}
