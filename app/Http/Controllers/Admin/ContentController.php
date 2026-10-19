<?php

namespace App\Http\Controllers\Admin;

use App\Http\Requests\SaveEditorialRequest;
use App\Infrastructure\Content\Database\EditorialRecord;
use App\Services\Content\SaveEditorial;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ContentController
{
    public function index(Request $request, string $kind)
    {
        $request->validate(['q' => ['nullable', 'string', 'max:120'], 'status' => ['nullable', 'in:draft,published,archived']]);

        return Inertia::render('admin/Content', ['kind' => $kind, 'search' => $request->string('q')->toString(), 'status' => $request->string('status')->toString(), 'records' => EditorialRecord::where('kind', $kind)->when($request->filled('q'), fn ($q) => $q->where('title', 'like', '%'.$request->q.'%'))->when($request->filled('status'), fn ($q) => $q->where('status', $request->status))->orderByDesc('updated_at')->paginate(15)->withQueryString()]);
    }

    public function create(string $kind)
    {
        return Inertia::render('admin/Editor', ['kind' => $kind]);
    }

    public function edit(string $kind, EditorialRecord $record)
    {
        abort_unless($record->kind === $kind, 404);

        return Inertia::render('admin/Editor', ['kind' => $kind, 'record' => $record]);
    }

    public function store(SaveEditorialRequest $request, SaveEditorial $save, string $kind)
    {
        $save->execute($request->user(), $kind, $request->validated());

        return redirect('/admin/'.$kind)->with('success', 'Content saved. Publication follows its status and release date.');
    }

    public function update(SaveEditorialRequest $request, SaveEditorial $save, string $kind, EditorialRecord $record)
    {
        $save->execute($request->user(), $kind, $request->validated(), $record);

        return redirect('/admin/'.$kind)->with('success','Content updated.');
    }
}
