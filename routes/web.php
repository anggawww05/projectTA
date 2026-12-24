<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Http\Controllers\AdminController;
use App\Http\Controllers\ComparisonController;
use App\Http\Controllers\RecommendationController;
use App\Http\Controllers\ShowcaseController;

// Route::inertia('/', 'welcome')->name('home');

Route::get('/', function () {
    return Inertia::render('guest/welcome');
});

Route::get('/showcase', [
    ShowcaseController::class, 'index'
])->name('showcase');

Route::get('/recommendation', [
    RecommendationController::class, 'index'
])->name('index');

Route::get('/komparasi', [
    ComparisonController::class, 'index'
])->name('comparison');

Route::get('/faq', function () {
    return Inertia::render('guest/faq');
})->name('faq');

Route::get('/recommendation/result', [
    RecommendationController::class, 'result'
])->name('result');

Route::get('/recommendation/result/detail-product', [
    RecommendationController::class, 'detail'
])->name('detail-product');

Route::get('/temp', [
    RecommendationController::class, 'rulebasedResult'
])->name('temp');


Route::get('/dashboard', [
    AdminController::class, 'viewDashboard'
])->name('dashboard');

Route::get('/manage-drone', [
    AdminController::class, 'viewListDrone'
])->name('manage-drone');

Route::post('/manage-drone/import', [
    AdminController::class, 'importDrone'
])->name('import-drone');

Route::get('/manage-drone/detail', [
    AdminController::class, 'viewDetailDrone'
])->name('detail-drone');

Route::get('/manage-drone/edit', [
    AdminController::class, 'viewEditDrone'
])->name('edit-drone');

Route::post('/manage-drone/edit', [
    AdminController::class, 'storeUpdateDrone'
])->name('update-drone');

Route::post('/manage-drone/delete', [
    AdminController::class, 'deleteDrone'
])->name('delete-drone');

Route::post('/manage-drone/delete-all', [
    AdminController::class, 'deleteAllDrones'
])->name('delete-all-drones');

Route::get('/manage-category', [
    AdminController::class, 'viewListCategory'
])->name('manage-category');

Route::get('/manage-category/add', [
    AdminController::class, 'viewAddCategory'
])->name('add-category');

Route::get('/manage-criteria', [
    AdminController::class, 'viewListCriteria'
])->name('manage-criteria');

Route::get('/manage-criteria/add', [
    AdminController::class, 'viewAddCriteria'
])->name('add-criteria');

Route::get('/manage-criteria/edit', [
    AdminController::class, 'viewEditCriteria'
])->name('edit-criteria');

Route::post('/manage-criteria/edit', [
    AdminController::class, 'updateCriteria'
])->name('update-criteria');

Route::get('/manage-rule', [
    AdminController::class, 'viewListRule'
])->name('manage-rule');

Route::get('/manage-rule/add', [
    AdminController::class, 'viewAddRule'
])->name('add-rule');

Route::post('/manage-rule/add', [
    AdminController::class, 'storeRule'
])->name('store-rule');

Route::get('/manage-rule/edit', [
    AdminController::class, 'viewEditRule'
])->name('edit-rule');

Route::post('/manage-rule/edit', [
    AdminController::class, 'updateRule'
])->name('update-rule');

Route::post('/manage-rule/delete', [
    AdminController::class, 'deleteRule'
])->name('delete-rule');

