@include('administration._styles')
@php($peso = fn ($amount) => '₱'.number_format((float) $amount, 2))
@php($formStatus = old('status', $editing?->status ?? 'unpaid'))
<section class="ccs-cms" v-pre>
    <h1>Student fines</h1>
    <p>Record student fines and mark them paid or waived. Students see only their own fines. Fines are never deleted; mark a fine waived to cancel it.</p>
    @if(session('success'))<p role="status" class="ccs-cms-status">{{ session('success') }}</p>@endif
    @if($errors->any())<div role="alert" class="ccs-cms-error">{{ $errors->first() }}</div>@endif
    <div class="ccs-cms-grid">
        <div class="ccs-cms-card">Unpaid fines<strong>{{ $peso($summary['unpaid_total']) }}</strong></div>
        <div class="ccs-cms-card">Students with unpaid fines<strong>{{ $summary['unpaid_students'] }}</strong></div>
        <div class="ccs-cms-card">Collected<strong>{{ $peso($summary['paid_total']) }}</strong></div>
    </div>
    <nav class="ccs-cms-nav" aria-label="Fine status">
        <a href="{{ $administrationRoute('utilities.student-fines', array_filter(['q' => $search])) }}" @if($status === '') aria-current="page" @endif>All</a>
        @foreach(['unpaid', 'paid', 'waived'] as $value)<a href="{{ $administrationRoute('utilities.student-fines', array_filter(['status' => $value, 'q' => $search])) }}" @if($status === $value) aria-current="page" @endif>{{ ucfirst($value) }}</a>@endforeach
    </nav>
    <form method="get" action="{{ $administrationRoute('utilities.student-fines') }}" class="ccs-cms-search">
        @if($status)<input type="hidden" name="status" value="{{ $status }}">@endif
        <input type="search" name="q" aria-label="Search fines" placeholder="Name, student number or violation" value="{{ $search }}" maxlength="120"><button type="submit">Search</button>
    </form>
    <div class="ccs-cms-table"><table><thead><tr><th>Student</th><th>Violation</th><th>Amount</th><th>Issued</th><th>Status</th><th><span class="sr-only">Actions</span></th></tr></thead><tbody>
    @forelse($fines as $fine)
        <tr>
            <td>{{ $fine->name }}<small>{{ $fine->student_number }}</small></td>
            <td>{{ $fine->violation }}</td>
            <td>{{ $peso($fine->amount) }}</td>
            <td>{{ \Illuminate\Support\Carbon::parse($fine->issued_on)->format('M j, Y') }}</td>
            <td>{{ ucfirst($fine->status) }}@if($fine->settled_on)<small>{{ \Illuminate\Support\Carbon::parse($fine->settled_on)->format('M j, Y') }}</small>@endif</td>
            <td><a href="{{ $administrationRoute('utilities.student-fines', array_filter(['edit' => $fine->id, 'status' => $status, 'q' => $search])) }}#fine-form">Edit<span class="sr-only"> fine for {{ $fine->name }}</span></a></td>
        </tr>
    @empty<tr><td colspan="6">{{ $search || $status ? 'No matching fines.' : 'No fines recorded yet.' }}</td></tr>@endforelse
    </tbody></table></div>
    <nav class="ccs-cms-nav" aria-label="Fine pagination">@if($fines->previousPageUrl())<a href="{{ $fines->previousPageUrl() }}">Previous</a>@endif<span>Page {{ $fines->currentPage() }} of {{ $fines->lastPage() }}</span>@if($fines->nextPageUrl())<a href="{{ $fines->nextPageUrl() }}">Next</a>@endif</nav>

    <h2 id="fine-form">{{ $editing ? 'Edit fine' : 'Record a fine' }}</h2>
    <form method="post" action="{{ $editing ? $administrationRoute('utilities.student-fines.update', ['id' => $editing->id]) : $administrationRoute('utilities.student-fines.store') }}" class="ccs-cms-form">
        @csrf
        @if($editing)@method('PUT')@endif
        <label>Student number<input name="student_number" list="ccs-student-numbers" required maxlength="64" autocomplete="off" value="{{ old('student_number', $editing?->student?->student_number) }}"></label>
        <datalist id="ccs-student-numbers">@foreach($students as $student)<option value="{{ $student->student_number }}">{{ $student->name }}</option>@endforeach</datalist>
        <label>Violation<input name="violation" required maxlength="160" value="{{ old('violation', $editing?->violation) }}" placeholder="For example: Absent from college assembly"></label>
        <label>Amount (₱)<input type="number" name="amount" required min="0.01" max="99999999.99" step="0.01" inputmode="decimal" value="{{ old('amount', $editing?->amount) }}"></label>
        <label>Date issued<input type="date" name="issued_on" required max="{{ $today }}" value="{{ old('issued_on', $editing?->issued_on?->toDateString() ?? $today) }}"></label>
        <label>Status<select name="status" required>@foreach(['unpaid', 'paid', 'waived'] as $value)<option value="{{ $value }}" @selected($formStatus === $value)>{{ ucfirst($value) }}</option>@endforeach</select></label>
        <label>Date paid or waived<input type="date" name="settled_on" max="{{ $today }}" value="{{ old('settled_on', $editing?->settled_on?->toDateString()) }}"><small>For paid or waived fines. Leave blank to use today.</small></label>
        <label>Receipt or approval reference (optional)<input name="reference" maxlength="64" value="{{ old('reference', $editing?->reference) }}"></label>
        <label>Staff notes (optional, not shown to students)<textarea name="notes" rows="3" maxlength="2000">{{ old('notes', $editing?->notes) }}</textarea></label>
        <button type="submit">{{ $editing ? 'Save fine' : 'Record fine' }}</button>
        @if($editing)<a href="{{ $administrationRoute('utilities.student-fines', array_filter(['status' => $status, 'q' => $search])) }}">Cancel editing</a>@endif
    </form>
    <p>Every change is recorded in the audit log. Spreadsheet import is not enabled yet.</p>
</section>

