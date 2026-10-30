<h1>Reset semester fines</h1>
<p>This manual reset covers all current student fines, regardless of search filters. Records are preserved in read-only history; payment statuses are not changed.</p>
@if($errors->any())<div role="alert" class="ccs-cms-error">{{ $errors->first() }}</div>@endif
<div class="ccs-cms-grid">
    <div class="ccs-cms-card">Current records<strong>{{ $resetPreview['count'] }}</strong></div>
    <div class="ccs-cms-card">Total amount<strong>{{ $peso($resetPreview['amount_total']) }}</strong></div>
    <div class="ccs-cms-card">Unpaid amount<strong>{{ $peso($resetPreview['unpaid_total']) }}</strong></div>
</div>
<form method="post" action="{{ $administrationRoute('utilities.student-fines.reset') }}" class="ccs-cms-form">
    @csrf
    <input type="hidden" name="preview_token" value="{{ $resetPreview['token'] }}">
    <label>Academic year being closed<input name="academic_year" value="{{ old('academic_year') }}" placeholder="2026-2027" pattern="[0-9]{4}-[0-9]{4}" maxlength="9" required></label>
    <label>Semester being closed<input name="semester" value="{{ old('semester') }}" placeholder="First semester" maxlength="60" required></label>
    <label>How should unpaid fines be handled?
        <select name="unpaid_handling" required>
            <option value="">Choose a policy</option>
            <option value="archive_all" @selected(old('unpaid_handling') === 'archive_all')>Archive all fines; start current balances at zero</option>
            <option value="carry_unpaid" @selected(old('unpaid_handling') === 'carry_unpaid')>Archive paid/waived fines; keep unpaid balances current</option>
        </select>
    </label>
    <p>Archiving an unpaid fine removes it from the current balance and preserves its unpaid status in history. Carrying unpaid fines keeps them editable and included in the current balance.</p>
    <label>Reason for reset<textarea name="reason" maxlength="500" required>{{ old('reason') }}</textarea></label>
    <label>Your current password<input type="password" name="current_password" autocomplete="current-password" required></label>
    <label>Type RESET to confirm<input name="confirmation" autocomplete="off" pattern="RESET" required></label>
    <p>Review expires in 10 minutes. If fine records change, review again before confirming. Each semester can be reset once.</p>
    <button type="submit" @disabled($resetPreview['count'] === 0)>Confirm semester reset</button>
    <a href="{{ $administrationRoute('utilities.student-fines') }}">Cancel</a>
</form>
