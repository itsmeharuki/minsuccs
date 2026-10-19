<?php

namespace App\Services\Content;

use App\Infrastructure\Content\Database\EditorialRecord;
use App\Models\User;
use App\Policies\EditorialRecordPolicy;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

final class SaveEditorial
{
    public function execute(User $actor, string $kind, array $data, ?EditorialRecord $record = null): EditorialRecord
    {
        abort_unless((new EditorialRecordPolicy)->create($actor), 403);
        abort_if($record && $record->kind !== $kind, 404);

        return DB::transaction(function () use ($actor, $kind, $data, $record) {
            $creating = ! $record;
            $record ??= new EditorialRecord;
            // Only escaped plain text reaches the frontend; arbitrary rich HTML is not supported.
            $data['body'] = strip_tags($data['body']);
            $data['summary'] = strip_tags($data['summary']);
            foreach (['published_at', 'expires_at', 'starts_at', 'ends_at'] as $key) {
                $data[$key] = ! empty($data[$key]) ? CarbonImmutable::parse($data[$key])->setTimezone(config('app.timezone'))->toDateTimeString() : null;
            }
            $record->fill([...$data, 'kind' => $kind, 'updated_by' => $actor->id]);
            if ($creating) {
                $record->uuid = (string) Str::uuid();
            } $record->save();
            DB::table('audit_logs')->insert(['actor_id' => $actor->id, 'action' => $creating ? 'content.created' : 'content.updated', 'subject_type' => 'editorial_record', 'subject_id' => $record->id, 'metadata' => json_encode(['kind' => $kind, 'status' => $record->status]), 'created_at' => now()]);

            return $record;
        });
    }
}
