<?php

namespace App\Http\Controllers;

use App\Domain\Fines\Fine;
use App\Domain\Fines\FineReports;
use App\Http\Requests\SaveFineRequest;
use App\Models\User;
use App\Services\Administration\AdministrationQueries;
use App\Services\Fines\SaveFine;
use App\Services\Identity\ProvisionStaffAccount;
use App\Services\Identity\ReviewStudentRegistration;
use Illuminate\Http\Request;
use Illuminate\View\View;

class SuperAdminController
{
    public function index(Request $request, AdministrationQueries $queries, string $section = 'dashboard'): View
    {
        $data = match ($section) {
            'dashboard' => $queries->overview($request),
            'students' => $queries->students($request),
            'approvals' => $queries->approvals($request),
            'fines' => app(FineReports::class)->page($request),
            'audit-log' => $queries->audits($request),
            'accounts' => $queries->administrators($request),
            'settings' => [],
            default => abort(404),
        };
        $routes = [
            'utilities.student-directory' => 'super-admin.students',
            'utilities.student-approvals' => 'super-admin.approvals',
            'utilities.student-approvals.review' => 'super-admin.approvals.review',
            'utilities.student-fines' => 'super-admin.fines',
            'utilities.student-fines.export' => 'super-admin.fines.export',
            'utilities.student-fines.store' => 'super-admin.fines.store',
            'utilities.student-fines.update' => 'super-admin.fines.update',
            'utilities.administrator-accounts' => 'super-admin.accounts',
            'utilities.administrator-accounts.store' => 'super-admin.accounts.store',
            'utilities.account-security.password' => 'super-admin.password',
        ];

        return view('administration.page', $data + [
            'section' => $section,
            'administrationRoute' => fn ($name, $parameters = []) => route($routes[$name], $parameters),
            'cmsAdminExists' => User::where('role', 'admin')->exists(),
        ]);
    }

    public function review(Request $request, int $id, ReviewStudentRegistration $review)
    {
        $data = $request->validate(['decision' => 'required|in:approved,rejected', 'reason' => 'nullable|required_if:decision,rejected|string|max:500']);
        $review->handle($request->user(), $id, $data['decision'], $data['reason'] ?? null);

        return redirect()->route('super-admin.approvals')->with('success', 'Student registration '.$data['decision'].'.');
    }

    public function createAccount(Request $request, ProvisionStaffAccount $provision)
    {
        $request->validate(['password' => 'required|confirmed']);
        $provision->handle($request->only('name', 'email', 'role', 'password', 'fines_year_level', 'fines_section'), $request->user());

        return redirect()->route('super-admin.accounts')->with('success', 'Staff account created.');
    }

    public function saveFine(SaveFineRequest $request, SaveFine $save, ?int $id = null)
    {
        $save->execute($request->user(), $request->validated(), $id ? Fine::findOrFail($id) : null);

        return redirect()->route('super-admin.fines')->with('success', $id ? 'Fine updated.' : 'Fine recorded.');
    }
}
