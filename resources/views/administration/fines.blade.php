@include('administration._styles')
@php($peso = fn ($amount) => '₱'.number_format((float) $amount, 2))
@if($resetPreview)
<section class="ccs-cms" v-pre>@include('administration.fine-reset-form')</section>
@elseif($activity)
@include('administration.fine-activity')
@elseif($history)
@include('administration.fine-history')
@else
<section class="ccs-cms" v-pre>
    <h1>Student fines</h1>
    <nav class="ccs-cms-nav" aria-label="Fine periods"><a href="{{ $administrationRoute('utilities.student-fines') }}" aria-current="page">Current fines</a><a href="{{ $administrationRoute('utilities.student-fines', ['view' => 'history']) }}">Previous semesters</a><a href="{{ $administrationRoute('utilities.student-fines', ['view' => 'activity']) }}">Movement history</a><a href="{{ $administrationRoute('utilities.student-fines', ['reset' => 1]) }}">Reset semester fines</a></nav>
    <p>Record student fines and mark them paid or waived. Students see only their own fines. Fines are never deleted; mark a fine waived to cancel it.</p>
    @if(session('success'))<p role="status" class="ccs-cms-status">{{ session('success') }}</p>@endif
    @if($errors->any())<div role="alert" class="ccs-cms-error">{{ $errors->first() }}</div>@endif
    <div class="ccs-cms-grid">
        <div class="ccs-cms-card">Unpaid fines<strong>{{ $peso($summary['unpaid_total']) }}</strong></div>
        <div class="ccs-cms-card">Students with unpaid fines<strong>{{ $summary['unpaid_students'] }}</strong></div>
        <div class="ccs-cms-card">Collected<strong>{{ $peso($summary['paid_total']) }}</strong></div>
    </div>
    @include('administration.fine-payment-overview')
    <p><a href="{{ $administrationRoute('utilities.student-fines.export', request()->only(['q', 'status', 'year_level', 'section']) + ['report' => 'fines']) }}">Export fine records CSV</a> <small>All matching records, across all pages.</small></p>
    <nav class="ccs-cms-nav" aria-label="Fine status">
        <a href="{{ $administrationRoute('utilities.student-fines', array_filter(['year_level' => request('year_level'), 'section' => request('section'), 'q' => $search])) }}" @if($status === '') aria-current="page" @endif>All</a>
        @foreach(['unpaid', 'paid', 'waived'] as $value)<a href="{{ $administrationRoute('utilities.student-fines', array_filter(['status' => $value, 'year_level' => request('year_level'), 'section' => request('section'), 'q' => $search])) }}" @if($status === $value) aria-current="page" @endif>{{ ucfirst($value) }}</a>@endforeach
    </nav>
    <form method="get" action="{{ $administrationRoute('utilities.student-fines') }}" class="ccs-cms-search">
        @if($status)<input type="hidden" name="status" value="{{ $status }}">@endif
        @include('administration.fine-class-filters')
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
            <td><a href="{{ $administrationRoute('utilities.student-fines', array_filter(['edit' => $fine->id, 'status' => $status, 'year_level' => request('year_level'), 'section' => request('section'), 'q' => $search])) }}#fine-form">Edit<span class="sr-only"> fine for {{ $fine->name }}</span></a></td>
        </tr>
    @empty<tr><td colspan="6">{{ $search || $status ? 'No matching fines.' : 'No fines recorded yet.' }}</td></tr>@endforelse
    </tbody></table></div>
    <nav class="ccs-cms-nav" aria-label="Fine pagination">@if($fines->previousPageUrl())<a href="{{ $fines->previousPageUrl() }}">Previous</a>@endif<span>Page {{ $fines->currentPage() }} of {{ $fines->lastPage() }}</span>@if($fines->nextPageUrl())<a href="{{ $fines->nextPageUrl() }}">Next</a>@endif</nav>

    <h2 id="fine-form">{{ $editing ? 'Edit fine' : 'Record a fine' }}</h2>
    @include('administration.fine-form')
    <p>Every change is recorded in the audit log. Spreadsheet import is not enabled yet.</p>
</section>
@endif

