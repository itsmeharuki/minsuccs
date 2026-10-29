@include('administration._styles')
<section class="ccs-cms" v-pre>
    <h1>Account settings</h1><p>Use at least 12 characters, mixed case, and a number.</p>
    @if(session('success'))<div class="ccs-cms-status" role="status">{{ session('success') }}</div>@endif
    @include('administration.password-form')
</section>

