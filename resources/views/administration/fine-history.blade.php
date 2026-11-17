@include('administration._styles')
<section class="ccs-cms" v-pre>
    <h1>Previous semester fines</h1>
    <p>Read-only records with their payment status at reset. Current balances are shown under current fines.</p>
    @if(session('success'))<p role="status" class="ccs-cms-status">{{ session('success') }}</p>@endif
    @if($selectedPeriod)
        <div class="ccs-cms-status">
            <strong>{{ $selectedPeriod->academic_year }} / {{ $selectedPeriod->semester }}</strong>
            <p>Closed {{ $selectedPeriod->closed_at->format('M j, Y g:i A') }}. {{ $selectedPeriod->fines_count }} fine records preserved; total {{ $peso($selectedPeriod->amount_total) }}.</p>
            <p>{{ $selectedPeriod->unpaid_handling === 'archive_all' ? 'All current fines were archived. Balances started at zero after this reset.' : 'Paid and waived fines were archived. Unpaid balances were carried forward.' }}</p>
        </div>
    @endif
    <nav class="ccs-cms-nav" aria-label="Fine periods"><a href="{{ $administrationRoute('utilities.student-fines') }}">Current fines</a><a href="{{ $administrationRoute('utilities.student-fines', ['view' => 'history']) }}" aria-current="page">Previous semesters</a><a href="{{ $administrationRoute('utilities.student-fines', ['view' => 'activity']) }}">Movement history</a></nav>
    <p><a href="{{ $administrationRoute('utilities.student-fines.export', request()->only(['q', 'status', 'year_level', 'section', 'semester']) + ['report' => 'fines', 'view' => 'history']) }}">Export fine records CSV</a> <small>All matching archived records.</small></p>
    <form method="get" action="{{ $administrationRoute('utilities.student-fines') }}" class="ccs-cms-search">
        <input type="hidden" name="view" value="history">
        <input type="search" name="q" aria-label="Search fine history" value="{{ $search }}" placeholder="Name, student number or violation" maxlength="120">
        @include('administration.fine-class-filters')
        <select name="semester" aria-label="Semester"><option value="">All semesters</option>@foreach($periods as $period)<option value="{{ $period->id }}" @selected(request('semester') == $period->id)>{{ $period->academic_year }} / {{ $period->semester }}</option>@endforeach</select>
        <select name="status" aria-label="Status at reset"><option value="">All statuses</option>@foreach(['unpaid', 'paid', 'waived'] as $value)<option value="{{ $value }}" @selected($status === $value)>{{ ucfirst($value) }}</option>@endforeach</select>
        <button type="submit">Filter history</button>
    </form>
    <div class="ccs-cms-table"><table><thead><tr><th>Student</th><th>Semester</th><th>Violation</th><th>Amount</th><th>Issued</th><th>Status at reset</th></tr></thead><tbody>
        @forelse($fines as $fine)<tr>
            <td>{{ $fine->name }}<small>{{ $fine->student_number }}</small></td>
            <td>{{ $fine->academic_year }}<small>{{ $fine->semester }}</small><small>Archived {{ \Illuminate\Support\Carbon::parse($fine->closed_at)->format('M j, Y') }}</small></td>
            <td>{{ $fine->violation }}</td><td>{{ $peso($fine->amount) }}</td>
            <td>{{ \Illuminate\Support\Carbon::parse($fine->issued_on)->format('M j, Y') }}</td>
            <td>{{ ucfirst($fine->status) }}@if($fine->settled_on)<small>{{ \Illuminate\Support\Carbon::parse($fine->settled_on)->format('M j, Y') }}</small>@endif</td>
        </tr>@empty<tr><td colspan="6">No previous fines match these filters.</td></tr>@endforelse
    </tbody></table></div>
    <nav class="ccs-cms-nav" aria-label="Fine history pagination">@if($fines->previousPageUrl())<a href="{{ $fines->previousPageUrl() }}">Previous</a>@endif<span>Page {{ $fines->currentPage() }} of {{ $fines->lastPage() }}</span>@if($fines->nextPageUrl())<a href="{{ $fines->nextPageUrl() }}">Next</a>@endif</nav>
</section>
