<?php

namespace App\Http\Controllers;

use App\Services\Identity\ReviewStudentRegistration;
use Illuminate\Http\Request;

class CmsStudentApprovalController
{
    public function update(Request $request, int $id, ReviewStudentRegistration $review)
    {
        $data = $request->validate(['decision' => 'required|in:approved,rejected', 'reason' => 'nullable|required_if:decision,rejected|string|max:500']);
        $review->handle($request->user(), $id, $data['decision'], $data['reason'] ?? null);

        return redirect(cp_route('utilities.student-approvals'))->with('success', $data['decision'] === 'approved' ? 'Student registration approved.' : 'Student registration rejected.');
    }
}
