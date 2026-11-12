@php($formStatus = old('status', $editing?->status ?? 'unpaid'))
@php($homeroomStudentSelector = auth()->user()->role === 'homeroom_treasurer')
<form method="post" action="{{ $editing ? $administrationRoute('utilities.student-fines.update', ['id' => $editing->id]) : $administrationRoute('utilities.student-fines.store') }}" class="ccs-cms-form fine-entry-form" @if(($enhancedFines ?? false) || ($finesArea ?? false)) data-fine-form @endif>
    @csrf
    @if($editing)@method('PUT')@endif
    <div class="fine-field fine-field-wide">
        <label for="fine-student-number">Student number</label>
        @if($homeroomStudentSelector)
        <select id="fine-student-number" name="student_number" required @disabled($students->isEmpty()) aria-describedby="fine-student-help @error('student_number') fine-student-error @enderror" @error('student_number') aria-invalid="true" @enderror>
            <option value="">{{ $students->isEmpty() ? 'No students in your assigned class' : 'Select a student' }}</option>
            @foreach($students as $student)
            <option value="{{ $student->student_number }}" data-name="{{ $student->name }}" @selected(old('student_number', $editing?->student?->student_number) === $student->student_number)>{{ $student->student_number }} — {{ $student->name }}</option>
            @endforeach
        </select>
        <small id="fine-student-help" data-student-name aria-live="polite">{{ $students->isEmpty() ? 'No students match your assigned year and section. Ask a super admin to check the class assignment and student records.' : 'Only students in Year '.auth()->user()->fines_year_level.', Section '.auth()->user()->fines_section.' are listed.' }}</small>
        @else
        <input id="fine-student-number" name="student_number" list="ccs-student-numbers" required maxlength="64" autocomplete="off" value="{{ old('student_number', $editing?->student?->student_number) }}" placeholder="Enter student number" aria-describedby="fine-student-help @error('student_number') fine-student-error @enderror" @error('student_number') aria-invalid="true" @enderror>
        <datalist id="ccs-student-numbers">@foreach($students as $student)<option value="{{ $student->student_number }}" data-name="{{ $student->name }}">{{ $student->name }}</option>@endforeach</datalist>
        <small id="fine-student-help" data-student-name aria-live="polite">Use the student's registered ID number.</small>
        @endif
        @error('student_number')<span id="fine-student-error" class="fine-field-error">{{ $message }}</span>@enderror
    </div>
    <div class="fine-field fine-field-wide">
        <label for="fine-violation">Violation</label>
        <input id="fine-violation" name="violation" required maxlength="160" value="{{ old('violation', $editing?->violation) }}" placeholder="Reason for the fine" @error('violation') aria-invalid="true" aria-describedby="fine-violation-error" @enderror>
        @error('violation')<span id="fine-violation-error" class="fine-field-error">{{ $message }}</span>@enderror
    </div>
    <div class="fine-field">
        <label for="fine-amount">Amount (₱)</label>
        <input id="fine-amount" type="number" name="amount" required min="0.01" max="99999999.99" step="0.01" inputmode="decimal" placeholder="0.00" value="{{ old('amount', $editing?->amount) }}" @error('amount') aria-invalid="true" aria-describedby="fine-amount-error" @enderror>
        @error('amount')<span id="fine-amount-error" class="fine-field-error">{{ $message }}</span>@enderror
    </div>
    <div class="fine-field">
        <label for="fine-issued">Date issued</label>
        <input id="fine-issued" type="date" name="issued_on" required max="{{ $today }}" value="{{ old('issued_on', $editing?->issued_on?->toDateString() ?? $today) }}" @error('issued_on') aria-invalid="true" aria-describedby="fine-issued-error" @enderror>
        @error('issued_on')<span id="fine-issued-error" class="fine-field-error">{{ $message }}</span>@enderror
    </div>
    <div class="fine-field fine-field-wide">
        <label for="fine-status">Status</label>
        <select id="fine-status" name="status" required @error('status') aria-invalid="true" aria-describedby="fine-status-error" @enderror>@foreach(['unpaid', 'paid', 'waived'] as $value)<option value="{{ $value }}" @selected($formStatus === $value)>{{ ucfirst($value) }}</option>@endforeach</select>
        @error('status')<span id="fine-status-error" class="fine-field-error">{{ $message }}</span>@enderror
    </div>
    <div class="fine-settlement fine-field-wide" data-settlement @if($errors->has('settled_on') || $errors->has('reference')) data-has-errors @endif>
        <div class="fine-field">
            <label for="fine-settled">Date paid or waived</label>
            <input id="fine-settled" type="date" name="settled_on" max="{{ $today }}" value="{{ old('settled_on', $editing?->settled_on?->toDateString()) }}" aria-describedby="fine-settled-help @error('settled_on') fine-settled-error @enderror" @error('settled_on') aria-invalid="true" @enderror>
            <small id="fine-settled-help">Leave blank to use today.</small>
            @error('settled_on')<span id="fine-settled-error" class="fine-field-error">{{ $message }}</span>@enderror
        </div>
        <div class="fine-field">
            <label for="fine-reference">Receipt or approval reference (optional)</label>
            <input id="fine-reference" name="reference" maxlength="64" placeholder="Reference number" value="{{ old('reference', $editing?->reference) }}" @error('reference') aria-invalid="true" aria-describedby="fine-reference-error" @enderror>
            @error('reference')<span id="fine-reference-error" class="fine-field-error">{{ $message }}</span>@enderror
        </div>
    </div>
    <div class="fine-field fine-field-wide">
        <label for="fine-notes">Staff notes (optional, not shown to students)</label>
        <textarea id="fine-notes" name="notes" rows="3" maxlength="2000" placeholder="Add a note for staff" @error('notes') aria-invalid="true" aria-describedby="fine-notes-error" @enderror>{{ old('notes', $editing?->notes) }}</textarea>
        @error('notes')<span id="fine-notes-error" class="fine-field-error">{{ $message }}</span>@enderror
    </div>
    <div class="fine-form-actions fine-field-wide">
        @if($finesArea ?? false)<a href="{{ $fineReturnUrl }}" data-close-dialog>Cancel</a>@endif
        <button type="submit" @disabled($homeroomStudentSelector && $students->isEmpty())>{{ $editing ? 'Save fine' : 'Record fine' }}</button>
        @if(!($finesArea ?? false) && $editing)<a href="{{ $administrationRoute('utilities.student-fines', array_filter(['status' => $status, 'q' => $search])) }}">Cancel editing</a>@endif
    </div>
</form>
