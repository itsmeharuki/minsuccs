@include('administration._styles')
<section class="ccs-cms cms-home" v-pre>
    <header class="cms-home-header">
        <div class="cms-home-identity"><img src="{{ asset('assets/images/ccslogo.png') }}" alt="CCS department logo" width="52" height="52"><div><span class="cms-home-eyebrow">College of Computer Studies</span><h1>College overview</h1><p>Website content and student records.</p></div></div>
        <a class="cms-home-website" href="{{ url('/') }}">View website <span aria-hidden="true">↗</span></a>
    </header>
    <form class="ccs-cms-search workspace-dashboard-search" method="get" action="{{ cp_route('utilities.student-directory') }}" role="search"><input type="search" name="q" aria-label="Search students" placeholder="Find a student by name or student number" maxlength="120"><button type="submit">Search</button></form>
    <div class="cms-home-stats" aria-label="Overview totals">
        <a href="{{ cp_route('utilities.student-approvals') }}"><span>Awaiting approval</span><strong>{{ number_format($pending) }}</strong><small>Review registrations</small></a>
        <a href="{{ cp_route('utilities.student-directory') }}"><span>Students</span><strong>{{ number_format($students) }}</strong><small>Open student directory</small></a>
        <div><span>Content drafts</span><strong>{{ number_format($drafts) }}</strong><small>Unpublished entries</small></div>
    </div>
    <section class="cms-home-section" aria-labelledby="cms-website-title">
        <div class="cms-section-heading"><h2 id="cms-website-title">Website content</h2><p>Choose a section to edit or publish.</p></div>
        <nav class="cms-content-links" aria-label="Website content">
            @foreach($websiteCollections as $handle => $details)<a href="{{ cp_route('collections.show', $handle) }}"><div><strong>{{ $details['label'] }}</strong><span>{{ $details['description'] }}</span></div><span class="cms-link-arrow" aria-hidden="true">→</span></a>@endforeach
            <a href="{{ cp_route('globals.variables.edit', 'site') }}"><div><strong>Website settings</strong><span>Homepage, dean message, identity, contact and footer.</span></div><span class="cms-link-arrow" aria-hidden="true">→</span></a>
        </nav>
    </section>
    <section class="cms-home-section" aria-labelledby="cms-students-title">
        <div class="cms-section-heading"><h2 id="cms-students-title">Student records</h2></div>
        <nav class="cms-student-links" aria-label="Student tools">
            @foreach($studentTools as $handle => $details)<a href="{{ cp_route('utilities.'.$handle) }}"><strong>{{ $details['label'] }}</strong><span>{{ $details['description'] }}</span><span class="cms-link-arrow" aria-hidden="true">→</span></a>@endforeach
        </nav>
    </section>
    @if($recent->isNotEmpty())
        <section class="cms-home-section cms-recent" aria-labelledby="cms-recent-title"><div class="cms-section-heading"><h2 id="cms-recent-title">Recently edited</h2></div><ul>@foreach($recent as $entry)<li><a href="{{ $entry->editUrl() }}">{{ $entry->get('title') }}</a><span>{{ $websiteCollections[$entry->collection()->handle()]['label'] }}</span><span class="cms-entry-state">{{ $entry->get('is_archived') ? 'Archived' : ($entry->published() ? 'Published / scheduled' : 'Draft') }}</span></li>@endforeach</ul></section>
    @endif
</section>
