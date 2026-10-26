<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rules\Password;

class CmsAdministratorController
{
    public function store(Request $request)
    {
        abort_unless($request->user()?->isSuperAdministrator(), 403);
        $request->merge(['email' => strtolower(trim((string) $request->input('email')))]);
        $data = $request->validate(['name' => 'required|string|max:255', 'email' => 'required|email|max:255|unique:users,email', 'role' => 'required|in:admin,super_admin', 'password' => ['required', 'confirmed', Password::min(12)->mixedCase()->numbers()]]);
        DB::transaction(function () use ($data, $request) {
            $user = new User;
            $user->forceFill(collect($data)->only(['name', 'email', 'password', 'role'])->all() + ['active' => true, 'approval_status' => 'approved'])->save();
            DB::table('audit_logs')->insert(['actor_id' => $request->user()->id, 'action' => 'administrator.created', 'subject_type' => 'user', 'subject_id' => $user->id, 'metadata' => json_encode(['role' => $data['role']]), 'created_at' => now()]);
        });

        return redirect(cp_route('utilities.administrator-accounts'))->with('success', 'Administrator account created.');
    }
}
