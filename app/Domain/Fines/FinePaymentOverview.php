<?php

namespace App\Domain\Fines;

use Illuminate\Database\Query\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/** Read-only student payment reporting; archived fines never affect current status. */
final class FinePaymentOverview
{
    private function baseQuery(Request $request): Builder
    {
        $actor = $request->user();
        $access = app(FineAccess::class);
        $totals = $access->fines($actor)->whereNull('fine_reset_id')->groupBy('student_id')
            ->selectRaw("student_id, SUM(CASE WHEN status = 'unpaid' THEN 1 ELSE 0 END) AS unpaid_count, SUM(CASE WHEN status = 'paid' THEN 1 ELSE 0 END) AS paid_count, SUM(CASE WHEN status = 'waived' THEN 1 ELSE 0 END) AS waived_count, SUM(CASE WHEN status = 'unpaid' THEN amount ELSE 0 END) AS outstanding, SUM(CASE WHEN status = 'paid' THEN amount ELSE 0 END) AS collected");
        $students = $access->students($actor)->join('users', 'users.id', '=', 'students.user_id')
            ->leftJoinSub($totals, 'payment_totals', 'payment_totals.student_id', '=', 'students.id')
            ->select('students.id', 'students.student_number', 'students.year_level', 'students.section', 'users.name')
            ->selectRaw("COALESCE(outstanding, 0) AS outstanding, COALESCE(collected, 0) AS collected, CASE WHEN unpaid_count > 0 THEN 'unpaid' WHEN paid_count > 0 THEN 'paid' WHEN waived_count > 0 THEN 'waived' ELSE 'no_fines' END AS payment_status");

        return DB::query()->fromSub($students->toBase(), 'student_payments');
    }

    public function rosterQuery(Request $request): Builder
    {
        $home = $request->user()->role === 'homeroom_treasurer';
        $paymentStatus = $home ? '' : $request->string('payment_status', 'unpaid')->toString();

        return $this->baseQuery($request)
            ->when(! $home && $request->filled('year_level'), fn ($q) => $q->where('year_level', $request->integer('year_level')))
            ->when(! $home && $request->filled('section'), fn ($q) => $q->where('section', $request->input('section')))
            ->when($request->filled('q'), fn ($q) => $q->where(fn ($q) => $q->where('name', 'like', '%'.$request->input('q').'%')->orWhere('student_number', 'like', '%'.$request->input('q').'%')))
            ->when($paymentStatus !== '', fn ($q) => $q->where('payment_status', $paymentStatus))
            ->orderByRaw("CASE WHEN payment_status = 'unpaid' THEN 0 WHEN payment_status = 'paid' THEN 1 ELSE 2 END")
            ->orderBy('name')->orderBy('id');
    }

    public function page(Request $request): array
    {
        $base = fn () => $this->baseQuery($request);
        $counts = "COUNT(*) AS students, SUM(CASE WHEN payment_status = 'unpaid' THEN 1 ELSE 0 END) AS unpaid, SUM(CASE WHEN payment_status = 'paid' THEN 1 ELSE 0 END) AS paid, SUM(CASE WHEN payment_status = 'waived' THEN 1 ELSE 0 END) AS waived, SUM(CASE WHEN payment_status = 'no_fines' THEN 1 ELSE 0 END) AS no_fines, COALESCE(SUM(outstanding), 0) AS outstanding, COALESCE(SUM(collected), 0) AS collected";
        $sections = $base()->select('year_level', 'section')->selectRaw($counts)
            ->groupBy('year_level', 'section')->orderBy('year_level')->orderBy('section')->get();
        $paymentStatus = $request->user()->role === 'homeroom_treasurer' ? '' : $request->string('payment_status', 'unpaid')->toString();
        $roster = $this->rosterQuery($request)->paginate(20, ['*'], 'student_page')->withQueryString();

        return ['paymentRoster' => $roster, 'paymentSections' => $sections, 'paymentTotals' => $base()->selectRaw($counts)->first(), 'paymentStatus' => $paymentStatus];
    }
}
