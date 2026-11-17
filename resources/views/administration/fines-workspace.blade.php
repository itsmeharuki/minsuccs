@php($peso = fn ($amount) => '₱'.number_format((float) $amount, 2))
@php($fineReturnUrl = $administrationRoute('utilities.student-fines', array_filter(['status' => $status, 'year_level' => request('year_level'), 'section' => request('section'), 'q' => $search, 'page' => request('page')])))
@php($fineCreateUrl = $administrationRoute('utilities.student-fines', array_filter(['create' => 1, 'status' => $status, 'year_level' => request('year_level'), 'section' => request('section'), 'q' => $search, 'page' => request('page')])))
@if($activity)
@include('administration.fine-activity')
@elseif($history)
@include('administration.fine-history')
@else
<div class="fines-workspace">
    <section class="fines-intro" aria-labelledby="fines-title">
        <div><p class="fines-eyebrow">College of Computer Studies</p><h1 id="fines-title">Student fines</h1><p>{{ auth()->user()->role === 'homeroom_treasurer' ? 'Year '.auth()->user()->fines_year_level.' · Section '.auth()->user()->fines_section.' only.' : 'All year levels and sections. Record fines and keep balances up to date.' }}</p></div>
        <div class="fine-heading-actions">@if(($area ?? null) === 'fines')<a class="fine-history-link" href="{{ route('fines.history') }}">View history</a>@endif<a class="fines-primary-link" href="{{ $fineCreateUrl }}" @unless($editing) data-open-dialog="fine-dialog" @endunless>Record a fine<span aria-hidden="true">+</span></a></div>
    </section>
    @if(session('success'))<div role="status" class="fines-feedback">{{ session('success') }}</div>@endif
    <section class="fines-totals" aria-label="Authorized student fine totals">
        <div class="fine-total fine-total-unpaid"><span>Outstanding balance</span><strong>{{ $peso($summary['unpaid_total']) }}</strong><small>Unpaid student fines</small></div>
        <div class="fine-total fine-total-students"><span>Students with unpaid fines</span><strong>{{ number_format($summary['unpaid_students']) }}</strong><small>Students with a balance</small></div>
        <div class="fine-total fine-total-paid"><span>Collected</span><strong>{{ $peso($summary['paid_total']) }}</strong><small>Fines marked as paid</small></div>
    </section>
    @include('administration.fine-payment-overview')
    <nav class="fines-tabs" aria-label="Fine periods"><a href="{{ $administrationRoute('utilities.student-fines') }}" aria-current="page">Current fines</a><a href="{{ $administrationRoute('utilities.student-fines', ['view' => 'history']) }}">Previous semesters</a></nav>
    <div class="fines-columns">
        <section class="fines-panel fines-records" aria-labelledby="fine-records-title">
            <div class="fines-panel-heading"><div><h2 id="fine-records-title">Fine records <span class="fines-count">{{ number_format($fines->total()) }}</span></h2><p>Review balances and update payment status.</p></div><a class="fine-history-link" href="{{ $administrationRoute('utilities.student-fines.export', request()->only(['q', 'status', 'year_level', 'section']) + ['report' => 'fines']) }}">Export fine records CSV</a></div>
            @if(auth()->user()->role !== 'homeroom_treasurer')
            <div class="fines-toolbar">
                <nav class="fines-tabs" aria-label="Fine status">
                    <a href="{{ $administrationRoute('utilities.student-fines', array_filter(['year_level' => request('year_level'), 'section' => request('section'), 'q' => $search])) }}" @if($status === '') aria-current="page" @endif>All</a>
                    @foreach(['unpaid', 'paid', 'waived'] as $value)<a href="{{ $administrationRoute('utilities.student-fines', array_filter(['status' => $value, 'year_level' => request('year_level'), 'section' => request('section'), 'q' => $search])) }}" @if($status === $value) aria-current="page" @endif>{{ ucfirst($value) }}</a>@endforeach
                </nav>
                <form method="get" action="{{ $administrationRoute('utilities.student-fines') }}" class="fines-search" role="search">
                    @if($status)<input type="hidden" name="status" value="{{ $status }}">@endif
                    @include('administration.fine-class-filters')
                    <div><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/></svg><input type="search" name="q" aria-label="Search fines" placeholder="Name, student ID or violation" value="{{ $search }}" maxlength="120"></div><button type="submit">Search</button>
                </form>
                @if($search)<p class="fines-search-note">Results for <strong>“{{ $search }}”</strong><a href="{{ $administrationRoute('utilities.student-fines', array_filter(['status' => $status, 'year_level' => request('year_level'), 'section' => request('section')])) }}">Clear search</a></p>@endif
                @if(request()->filled('year_level') || request()->filled('section'))<p class="fines-search-note"><a href="{{ $administrationRoute('utilities.student-fines') }}">Clear filters</a></p>@endif
            </div>
            @endif
            @if($fines->isNotEmpty())
                <div class="fines-table-wrap" role="region" aria-label="Student fine records, scroll horizontally for all columns" tabindex="0"><table class="fines-table" role="table"><caption class="sr-only">Student fine records</caption><thead><tr><th scope="col">{{ ($area ?? null) === 'fines' ? 'Student' : 'Student / violation' }}</th>@if(($area ?? null) === 'fines')<th scope="col">Fine details</th>@endif<th scope="col">Amount</th><th scope="col">Status</th><th scope="col"><span class="sr-only">Actions</span></th></tr></thead><tbody>
                @foreach($fines as $fine)
                    <tr @class(['fine-row-editing' => $editing?->id === $fine->id])>
                        <td class="fine-person"><strong>{{ $fine->name }}</strong><span class="fine-student-number">{{ $fine->student_number }} · Year {{ $fine->year_level ?? '—' }} / {{ $fine->section ?? '—' }}</span>@if(($area ?? null) === 'fines')</td><td class="fine-details">@endif<span class="fine-reason">{{ $fine->violation }}</span><span class="fine-issued">Fine #{{ $fine->id }} · Issued {{ \Illuminate\Support\Carbon::parse($fine->issued_on)->format('M j, Y') }}</span></td>
                        <td class="fine-money" data-label="Amount">{{ $peso($fine->amount) }}</td>
                        <td class="fine-state"><span class="fine-badge fine-badge-{{ $fine->status }}">{{ ucfirst($fine->status) }}</span>@if($fine->settled_on)<span class="fine-settled-date">{{ \Illuminate\Support\Carbon::parse($fine->settled_on)->format('M j, Y') }}</span>@endif</td>
                        <td class="fine-row-action"><a href="{{ $administrationRoute('utilities.student-fines', array_filter(['edit' => $fine->id, 'status' => $status, 'year_level' => request('year_level'), 'section' => request('section'), 'q' => $search, 'page' => request('page')])) }}">Edit<span class="sr-only"> fine for {{ $fine->name }}</span></a> <a class="fine-record-history" href="{{ $administrationRoute('utilities.student-fines', ['view' => 'activity', 'fine_id' => $fine->id]) }}">History<span class="sr-only"> fine for {{ $fine->name }}</span></a></td>
                    </tr>
                @endforeach
                </tbody></table></div>
            @else
                <div class="fines-empty"><span class="fines-empty-mark" aria-hidden="true">—</span><h3>{{ $search || $status || request()->filled('year_level') || request()->filled('section') ? 'No matching fines' : 'No fines recorded yet' }}</h3><p>{{ $search || $status || request()->filled('year_level') || request()->filled('section') ? 'Try another name, student number or status.' : 'New fines will appear here after you record them.' }}</p>@if($search || $status || request()->filled('year_level') || request()->filled('section'))<a href="{{ $administrationRoute('utilities.student-fines') }}">Show all records</a>@else<a href="{{ $fineCreateUrl }}" @unless($editing) data-open-dialog="fine-dialog" @endunless>Record the first fine</a>@endif</div>
            @endif
            <nav class="fines-pagination" aria-label="Fine pagination"><span>{{ $fines->total() ? $fines->firstItem().'–'.$fines->lastItem().' of '.number_format($fines->total()).' records' : '0 records' }}</span><div>@if($fines->previousPageUrl())<a href="{{ $fines->previousPageUrl() }}" rel="prev">Previous</a>@endif<span>Page {{ $fines->currentPage() }} of {{ $fines->lastPage() }}</span>@if($fines->nextPageUrl())<a href="{{ $fines->nextPageUrl() }}" rel="next">Next</a>@endif</div></nav>
        </section>
    </div>
    <dialog id="fine-dialog" class="staff-modal fines-entry" aria-labelledby="fine-form" aria-describedby="fine-modal-description" data-staff-dialog data-return-url="{{ $fineReturnUrl }}" @if($editing || $errors->any() || request()->boolean('create')) open data-auto-open @endif>
        <div class="staff-modal-heading">
            <div><p class="fines-eyebrow">{{ $editing ? 'Update record' : 'New record' }}</p><h2 id="fine-form">{{ $editing ? 'Edit fine' : 'Record a fine' }}</h2><p id="fine-modal-description">{{ $editing ? 'Update the details or change the status.' : (auth()->user()->role === 'homeroom_treasurer' ? 'Select a student from your assigned class and enter the fine details.' : 'Enter the student number and fine details.') }}</p></div>
            <a class="staff-modal-close" href="{{ $fineReturnUrl }}" data-close-dialog aria-label="Close fine form">×</a>
        </div>
        <div class="staff-modal-body">
            @if($errors->any())<div role="alert" class="fines-feedback fines-feedback-error"><strong>Check the fine details.</strong> {{ $errors->first() }}</div>@endif
            @include('administration.fine-form')
        </div>
        <p class="fines-entry-note">Changes are recorded in the audit log. Waive a fine to cancel it.</p>
    </dialog>
</div>
@endif
