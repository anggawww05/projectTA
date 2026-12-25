<?php

namespace App\Http\Controllers;

use App\Models\Drone;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Inertia\Inertia;

class ShowcaseController extends Controller
{
    public function index(Request $request)
    {
        $search = trim((string) $request->query('q', ''));
        $drones = $this->searchProduct($search);

        return Inertia::render('guest/showcase', [
            'drones' => $drones,
            'searchQuery' => $search,
        ]);
    }

    private function resolvePrimaryImage(Drone $drone): ?string
    {
        if (!$drone->relationLoaded('images') || $drone->images->isEmpty()) {
            return null;
        }

        foreach ($drone->images as $img) {
            $normalized = $this->normalizeImage($img->image_url ?? null);
            if ($normalized !== null) {
                return $normalized;
            }
        }

        return null;
    }

    private function normalizeImage(?string $path): ?string
    {
        if ($path === null || trim($path) === '') {
            return null;
        }

        $trimmed = trim($path);

        if (
            str_starts_with($trimmed, 'http://')
            || str_starts_with($trimmed, 'https://')
            || str_starts_with($trimmed, '/')
        ) {
            return $trimmed;
        }

        return '/' . ltrim($trimmed, '/');
    }

    private function searchProduct(string $search = '')
    {
        $query = Drone::query()->orderBy('id');

        if (Schema::hasTable('drone_images')) {
            $query->with('images');
        }

        if ($search !== '') {
            $query->where('name', 'like', "%{$search}%");
        }

        $drones = $query->get()->map(function (Drone $drone) {
            $data = $drone->toArray();
            $data['image'] = $this->resolvePrimaryImage($drone);
            unset($data['images']);

            return $data;
        })->values();

        return $drones;
    }
}
