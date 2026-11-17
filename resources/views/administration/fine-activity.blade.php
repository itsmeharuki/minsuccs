@include('administration._styles')
@if(($area ?? null) !== 'fines')<link rel="stylesheet" href="{{ asset('assets/css/treasurer-workspace.css') }}?v={{ filemtime(public_path('assets/css/treasurer-workspace.css')) }}">@endif
@php
    $activityUrl = $administrationRoute('utilities.student-fines', ['view' => 'activity']);
@endphp
<section class="fine-history-page" v-pre aria-labelledby="movement-title">
    <header class="fine-history-heading">
        <div><p class="fines-eyebrow">Treasury records</p><h1 id="movement-title">Movement history</h1><p>Trace each fine from the first entry to its latest change.</p></div>
        <a class="fine-history-link" href="{{ $administrationRoute('utilities.student-fines') }}">← Fine records</a>
    </header>
    @if(auth()->user()->role === 'homeroom_treasurer')<p class="fine-scope-label">Year {{ auth()->user()->fines_year_level }} · Section {{ auth()->user()->fines_section }} only.</p>@endif
    <section class="fine-history-panel" aria-label="Fine movement records">
        <form method="get" action="{{ $activityUrl }}" class="fine-history-filters" role="search">
            @unless(($area ?? null) === 'fines')<input type="hidden" name="view" value="activity">@endunless
            <label class="fine-filter fine-filter-search">Search students<input type="search" name="q" aria-label="Search movement history" value="{{ $search }}" placeholder="Name or student number" maxlength="120"></label>
            @include('administration.fine-class-filters')
            <label class="fine-filter">Movement<select name="movement" aria-label="Movement"><option value="">All movements</option>@foreach(['fine.created' => 'Fine recorded', 'fine.updated' => 'Fine updated', 'fine.archived' => 'Semester archived'] as $action => $label)<option value="{{ $action }}" @selected(request('movement') === $action)>{{ $label }}</option>@endforeach</select></label>
            <label class="fine-filter fine-filter-id">Fine number<input type="number" name="fine_id" min="1" value="{{ request('fine_id') }}" placeholder="e.g. 12"></label>
            <button type="submit" class="fine-filter-submit">Filter history</button>
            @if(request()->hasAny(['q', 'year_level', 'section', 'movement', 'fine_id']))<a class="fine-filter-clear" href="{{ $activityUrl }}">Clear filters</a>@endif
        </form>
        <div class="fine-history-meta"><strong>{{ number_format($movements->total()) }} {{ $movements->total() === 1 ? 'movement' : 'movements' }}</strong><span>Newest first · Manila time (UTC+8)</span></div>
        <div class="fine-history-table-wrap" role="region" aria-label="Movement history table, scroll horizontally for all columns" tabindex="0">
            <table class="fine-history-table">
                <caption class="sr-only">Fine movements with date, student, recorded changes and staff member</caption>
                <thead><tr><th scope="col">Date &amp; time</th><th scope="col">Record</th><th scope="col">Student</th><th scope="col">Movement</th><th scope="col">Changes</th><th scope="col">Recorded by</th></tr></thead>
                <tbody>
                @forelse($movements as $movement)
                    @php
                        $details = json_decode($movement->metadata, true) ?? [];
                        $before = $details['before'] ?? [];
                        $after = $details['after'] ?? [];
                        $changes = array_filter($after, fn ($value, $field) => $movement->action === 'fine.created' || ($before[$field] ?? null) !== $value, ARRAY_FILTER_USE_BOTH);
                        $labels = ['student_id' => 'Student record ID', 'violation' => 'Violation', 'amount' => 'Amount (PHP)', 'issued_on' => 'Issued on', 'status' => 'Status', 'settled_on' => 'Settled on', 'reference' => 'Receipt / approval reference', 'notes' => 'Staff notes', 'fine_reset_id' => 'Semester archive ID'];
                        $display = function ($value, $field) {
                            if ($value === null || $value === '') return '—';
                            if (in_array($field, ['issued_on', 'settled_on'])) return \Illuminate\Support\Carbon::parse($value)->format('M j, Y');
                            return (string) $value;
                        };
                        $stamp = \Illuminate\Support\Carbon::parse($movement->created_at)->timezone('Asia/Manila');
                    @endphp
                    <tr class="fine-movement">
                        <td class="fine-history-date"><strong>{{ $stamp->format('M j, Y') }}</strong><small>{{ $stamp->format('g:i:s A') }}</small></td>
                        <td><a class="fine-id-link" href="{{ $administrationRoute('utilities.student-fines', ['view' => 'activity', 'fine_id' => $movement->subject_id]) }}">Fine #{{ $movement->subject_id }}</a><small>Audit #{{ $movement->id }}</small></td>
                        <td class="fine-history-student"><strong>{{ $movement->student_name }}</strong><small>{{ $movement->student_number }}</small></td>
                        <td><span class="fine-movement-label fine-movement-{{ str_replace('fine.', '', $movement->action) }}">{{ ['fine.created' => 'Fine recorded', 'fine.updated' => 'Fine updated', 'fine.archived' => 'Semester archived'][$movement->action] }}</span></td>
                        <td class="fine-history-changes">
                            @if($after)
                                @if(isset($changes['status']))<p class="fine-change-preview">Status: @if(isset($before['status'])){{ ucfirst($before['status']) }} → @endif<strong>{{ ucfirst($after['status']) }}</strong></p>@endif
                                @if(isset($changes['amount']))<p class="fine-change-preview">Amount: @if(isset($before['amount']))₱{{ number_format((float) $before['amount'], 2) }} → @endif<strong>₱{{ number_format((float) $after['amount'], 2) }}</strong></p>@endif
                                @if($movement->action === 'fine.archived')<p class="fine-change-preview">{{ $details['academic_year'] }} / {{ $details['semester'] }}</p>@endif
                                @if($changes)
                                <details class="fine-change-details"><summary>{{ count($changes) }} {{ count($changes) === 1 ? 'field' : 'fields' }} {{ $movement->action === 'fine.created' ? 'recorded' : 'changed' }}<span class="sr-only"> · Audit #{{ $movement->id }}</span></summary>
                                    <dl class="fine-change-list">
                                    @foreach($changes as $field => $value)
                                        <div><dt>{{ $labels[$field] ?? $field }}</dt><dd>@if($movement->action !== 'fine.created')<span class="fine-before">{{ $display($before[$field] ?? null, $field) }}</span><span class="fine-change-arrow" aria-label="changed to">→</span>@endif<strong>{{ $display($value, $field) }}</strong></dd></div>
                                    @endforeach
                                    </dl>
                                </details>
                                @else<p class="fine-change-preview">Saved without changing fine details.</p>@endif
                            @else
                                <span class="fine-legacy-label">Legacy entry</span><p class="fine-change-preview">Amount: {{ $details['amount'] ?? 'Not recorded' }}</p><p class="fine-change-preview">Status: {{ $details['previous_status'] ?? 'Not recorded' }} → {{ $details['status'] ?? 'Not recorded' }}</p>
                            @endif
                        </td>
                        <td class="fine-history-actor"><strong>{{ $movement->actor_name ?? 'Former account' }}</strong>@if(isset($details['actor_role']))<small>{{ ucwords(str_replace('_', ' ', $details['actor_role'])) }}</small>@endif</td>
                    </tr>
                @empty<tr><td colspan="6" class="fine-history-empty"><strong>No movements match these filters.</strong><p>Try another student, fine number or class.</p></td></tr>@endforelse
                </tbody>
            </table>
        </div>
        <nav class="fines-pagination" aria-label="Movement history pagination"><span>{{ $movements->total() ? $movements->firstItem().'–'.$movements->lastItem().' of '.number_format($movements->total()) : '0' }} movements</span><div>@if($movements->previousPageUrl())<a href="{{ $movements->previousPageUrl() }}" rel="prev">Previous</a>@endif<span>Page {{ $movements->currentPage() }} of {{ $movements->lastPage() }}</span>@if($movements->nextPageUrl())<a href="{{ $movements->nextPageUrl() }}" rel="next">Next</a>@endif</div></nav>
    </section>
    <p class="fine-history-footnote">Read-only audit records. Older entries show only the details recorded at the time.</p>
</section>
