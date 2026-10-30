@include('administration._styles')
<section class="ccs-cms" v-pre>
    <h1>Student directory</h1><p>Read-only student records from the application database.</p>
    <form method="get" action="{{ $administrationRoute('utilities.student-directory') }}" class="ccs-cms-search"><input type="search" name="q" aria-label="Search students" placeholder="Name or student number" value="{{ $search }}" maxlength="120"><button type="submit">Search</button></form>
    <div class="ccs-cms-table"><table role="table"><thead><tr><th scope="col">Student</th><th scope="col">Student number</th><th scope="col">Program / year / section</th><th scope="col">Status</th></tr></thead><tbody>
    @forelse($students as $student)<tr><td data-label="Student">{{ $student->name }}<small>{{ $student->email }}</small></td><td data-label="Student number">{{ $student->student_number }}</td><td data-label="Program / year / section">{{ $student->program ?: 'Not assigned' }}<small>{{ $student->year_level ? 'Year '.$student->year_level : 'Year not assigned' }}</small><small>{{ $student->section }}</small></td><td data-label="Status">{{ $student->active ? 'Active' : 'Inactive' }}</td></tr>
    @empty<tr><td colspan="4">No student records found.</td></tr>@endforelse
    </tbody></table></div>
    <nav class="ccs-cms-nav" aria-label="Student pagination">@if($students->previousPageUrl())<a href="{{ $students->previousPageUrl() }}">Previous</a>@endif<span>Page {{ $students->currentPage() }} of {{ $students->lastPage() }}</span>@if($students->nextPageUrl())<a href="{{ $students->nextPageUrl() }}">Next</a>@endif</nav>
</section>

