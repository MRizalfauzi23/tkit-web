<?php

use App\Http\Controllers\Api\V1\Angket\AngketFormController;
use App\Http\Controllers\Api\V1\Angket\AngketPertanyaanController;
use App\Http\Controllers\Api\V1\Angket\AngketSectionController;
use App\Http\Controllers\Api\V1\Auth\AuthController;
use App\Http\Controllers\Api\V1\Eraport\EraportAspekController;
use App\Http\Controllers\Api\V1\Eraport\EraportDailyAssessmentController;
use App\Http\Controllers\Api\V1\Eraport\EraportIndikatorController;
use App\Http\Controllers\Api\V1\Eraport\EraportObservasiController;
use App\Http\Controllers\Api\V1\Eraport\EraportRaportController;
use App\Http\Controllers\Api\V1\Eraport\EraportSkalaCapaianController;
use App\Http\Controllers\Api\V1\Master\BiayaController;
use App\Http\Controllers\Api\V1\Master\EraportSettingController;
use App\Http\Controllers\Api\V1\Master\FcmSettingController;
use App\Http\Controllers\Api\V1\Master\GelombangPpdbController;
use App\Http\Controllers\Api\V1\Master\JenisPembayaranController;
use App\Http\Controllers\Api\V1\Master\JenisPendaftaranController;
use App\Http\Controllers\Api\V1\Master\KelasController;
use App\Http\Controllers\Api\V1\Master\MidtransSettingController;
use App\Http\Controllers\Api\V1\Master\PendaftarController;
use App\Http\Controllers\Api\V1\Master\PermissionController;
use App\Http\Controllers\Api\V1\Master\RoleController;
use App\Http\Controllers\Api\V1\Master\RombelController;
use App\Http\Controllers\Api\V1\Master\SchoolProfileSettingController;
use App\Http\Controllers\Api\V1\Master\SuratController;
use App\Http\Controllers\Api\V1\Master\TahapController;
use App\Http\Controllers\Api\V1\Master\TahunAjaranController;
use App\Http\Controllers\Api\V1\Master\UserController;
use App\Http\Controllers\Api\V1\Master\WebsiteFacilityController;
use App\Http\Controllers\Api\V1\Master\WebsiteGalleryController;
use App\Http\Controllers\Api\V1\Master\WebsiteRegistrationInfoController;
use App\Http\Controllers\Api\V1\Master\WebsiteSettingController;
use App\Http\Controllers\Api\V1\Master\WebsiteTestimonialController;
use App\Http\Controllers\Api\V1\Notification\FcmDeviceTokenController;
use App\Http\Controllers\Api\V1\Notification\NotificationInboxController;
use App\Http\Controllers\Api\V1\Ppdb\AngketController;
use App\Http\Controllers\Api\V1\Ppdb\PendaftaranController;
use App\Http\Controllers\Api\V1\Ppdb\PembayaranController;
use App\Http\Controllers\Api\V1\Ppdb\RegionController;
use App\Http\Controllers\Api\V1\Prs\PrsAngketController;
use Illuminate\Foundation\Http\Middleware\ValidateCsrfToken;
use Illuminate\Support\Facades\Route;

Route::prefix('v1/auth')->group(function (): void {
    Route::post('login', [AuthController::class, 'login']);
    Route::post('refresh', [AuthController::class, 'refresh']);
    Route::middleware(['auth:sanctum', 'token.idle'])->group(function (): void {
        Route::post('logout', [AuthController::class, 'logout']);
        Route::get('me', [AuthController::class, 'me']);
    });
});

Route::prefix('v1/master')->middleware(['auth:sanctum', 'token.idle', 'team.context'])->group(function (): void {
    Route::post('tahun-ajaran/import', [TahunAjaranController::class, 'import']);
    Route::apiResource('tahun-ajaran', TahunAjaranController::class)->parameters(['tahun-ajaran' => 'tahun_ajaran']);
    Route::apiResource('kelas', KelasController::class)->parameters(['kelas' => 'kelas']);
    Route::apiResource('rombels', RombelController::class)->parameters(['rombels' => 'rombel']);
    Route::apiResource('jenis-pembayaran', JenisPembayaranController::class)->parameters(['jenis-pembayaran' => 'jenis_pembayaran']);
    Route::apiResource('jenis-pendaftaran', JenisPendaftaranController::class)->parameters(['jenis-pendaftaran' => 'jenis_pendaftaran']);
    Route::apiResource('gelombang-ppdb', GelombangPpdbController::class)->parameters(['gelombang-ppdb' => 'gelombang_ppdb']);
    Route::apiResource('tahap', TahapController::class)->parameters(['tahap' => 'tahap']);
    Route::apiResource('surat', SuratController::class)->parameters(['surat' => 'surat']);
    Route::apiResource('biaya', BiayaController::class)->parameters(['biaya' => 'biaya']);
    Route::get('settings/midtrans', [MidtransSettingController::class, 'show']);
    Route::put('settings/midtrans', [MidtransSettingController::class, 'update']);
    Route::get('settings/eraport', [EraportSettingController::class, 'show']);
    Route::put('settings/eraport', [EraportSettingController::class, 'update']);
    Route::get('settings/school-profile', [SchoolProfileSettingController::class, 'show']);
    Route::put('settings/school-profile', [SchoolProfileSettingController::class, 'update']);
    Route::get('settings/website', [WebsiteSettingController::class, 'show']);
    Route::put('settings/website', [WebsiteSettingController::class, 'update']);
    Route::get('settings/fcm', [FcmSettingController::class, 'show']);
    Route::put('settings/fcm', [FcmSettingController::class, 'update']);
    Route::post('settings/fcm/test', [FcmSettingController::class, 'sendTest']);
    Route::apiResource('website-registration-infos', WebsiteRegistrationInfoController::class)
        ->parameters(['website-registration-infos' => 'website_registration_info']);
    Route::apiResource('website-testimonials', WebsiteTestimonialController::class)
        ->parameters(['website-testimonials' => 'website_testimonial']);
    Route::apiResource('website-facilities', WebsiteFacilityController::class)
        ->parameters(['website-facilities' => 'website_facility']);
    Route::apiResource('website-galleries', WebsiteGalleryController::class)
        ->parameters(['website-galleries' => 'website_gallery']);
    Route::patch('pendaftars/{pendaftar}/status-pembayaran', [PendaftarController::class, 'updatePaymentStatus']);
    Route::patch('pendaftars/{pendaftar}/status-seleksi', [PendaftarController::class, 'updateSelectionStatus']);
    Route::patch('pendaftars/{pendaftar}/student-role', [PendaftarController::class, 'updateStudentRole']);
    Route::patch('pendaftars/{pendaftar}/kebijakan-biaya', [PendaftarController::class, 'updateBiayaKebijakan']);
    Route::get('siswas', [PendaftarController::class, 'students']);
    Route::apiResource('pendaftars', PendaftarController::class)->parameters(['pendaftars' => 'pendaftar']);
    Route::apiResource('roles', RoleController::class)
        ->middleware('permission:access.roles.manage')
        ->parameters(['roles' => 'role']);
    Route::apiResource('permissions', PermissionController::class)
        ->middleware('permission:access.permissions.manage')
        ->parameters(['permissions' => 'permission']);
    Route::get('users/teams', [UserController::class, 'teams'])
        ->middleware('permission:access.users.manage');
    Route::apiResource('users', UserController::class)
        ->middleware('permission:access.users.manage')
        ->parameters(['users' => 'user']);
});

Route::prefix('v1/master/angket')->middleware(['auth:sanctum', 'token.idle', 'team.context'])->group(function (): void {
    Route::apiResource('forms', AngketFormController::class)->parameters(['forms' => 'angket_form']);
    Route::apiResource('sections', AngketSectionController::class)->parameters(['sections' => 'angket_section']);
    Route::get('pertanyaans/{angket_pertanyaan}/bank-soal', [AngketPertanyaanController::class, 'bankSoalDetail']);
    Route::post('pertanyaans/{angket_pertanyaan}/bank-soal/generate', [AngketPertanyaanController::class, 'generateFromBank']);
    Route::apiResource('pertanyaans', AngketPertanyaanController::class)->parameters(['pertanyaans' => 'angket_pertanyaan']);
});

Route::prefix('v1/ppdb')->group(function (): void {
    Route::post('pendaftaran/submit', [PendaftaranController::class, 'submit']);
    Route::get('regions/provinces', [RegionController::class, 'provinces']);
    Route::get('regions/cities', [RegionController::class, 'cities']);
    Route::get('regions/districts', [RegionController::class, 'districts']);
    Route::get('regions/villages', [RegionController::class, 'villages']);
    Route::post('payments/midtrans/notification', [PembayaranController::class, 'handleMidtransNotification']);
    Route::middleware(['auth:sanctum', 'token.idle'])->group(function (): void {
        Route::post('angket/draft', [AngketController::class, 'saveDraft']);
        Route::post('angket/submit', [AngketController::class, 'submit']);
        Route::get('payments/history', [PembayaranController::class, 'history']);
        Route::post('payments/midtrans/snap', [PembayaranController::class, 'createMidtransSnapTransaction']);
        Route::post('payments/midtrans/sync-status', [PembayaranController::class, 'syncMidtransStatus']);
    });
});

Route::prefix('v1/eraport')->middleware(['auth:sanctum', 'token.idle', 'team.context'])->group(function (): void {
    Route::post('indikators/sync-default', [EraportIndikatorController::class, 'syncDefault'])
        ->middleware('permission:eraport.master.manage');
    Route::apiResource('aspeks', EraportAspekController::class)
        ->middleware('permission:eraport.master.manage')
        ->parameters(['aspeks' => 'eraport_aspek']);
    Route::apiResource('indikators', EraportIndikatorController::class)
        ->middleware('permission:eraport.master.manage')
        ->parameters(['indikators' => 'eraport_indikator']);
    Route::apiResource('skala-capaians', EraportSkalaCapaianController::class)
        ->middleware('permission:eraport.master.manage')
        ->parameters(['skala-capaians' => 'eraport_skala_capaian']);
    Route::apiResource('observasis', EraportObservasiController::class)
        ->middleware('permission:eraport.observasi.manage')
        ->parameters(['observasis' => 'eraport_observasi']);
    Route::get('daily-assessments/matrix', [EraportDailyAssessmentController::class, 'matrix'])
        ->middleware('permission:eraport.observasi.manage');
    Route::get('daily-assessments/summaries', [EraportDailyAssessmentController::class, 'summaries'])
        ->middleware('permission:eraport.observasi.manage');
    Route::put('daily-assessments/matrix', [EraportDailyAssessmentController::class, 'syncMatrix'])
        ->middleware('permission:eraport.observasi.manage')
        ->withoutMiddleware([ValidateCsrfToken::class]);
    Route::apiResource('daily-assessments', EraportDailyAssessmentController::class)
        ->middleware('permission:eraport.observasi.manage')
        ->parameters(['daily-assessments' => 'daily_assessment']);

    Route::apiResource('raports', EraportRaportController::class)
        ->middleware('permission:eraport.raport.manage')
        ->parameters(['raports' => 'eraport_raport']);
    Route::put('raports/{eraport_raport}/details', [EraportRaportController::class, 'syncDetails'])
        ->middleware('permission:eraport.raport.manage');
    Route::post('raports/{eraport_raport}/sync-from-daily-assessments', [EraportRaportController::class, 'syncFromDailyAssessments'])
        ->middleware('permission:eraport.raport.manage');
    Route::post('raports/classroom/pull', [EraportRaportController::class, 'pullClassroom'])
        ->middleware('permission:eraport.raport.manage');
    Route::post('raports/classroom/submit', [EraportRaportController::class, 'submitClassroom'])
        ->middleware('permission:eraport.raport.manage');
    Route::patch('raports/{eraport_raport}/status', [EraportRaportController::class, 'updateStatus'])
        ->middleware('permission:eraport.raport.manage|eraport.raport.validate|eraport.raport.publish');
});

Route::prefix('v1/prs')->middleware(['auth:sanctum', 'token.idle', 'team.context'])->group(function (): void {
    Route::get('data-angket', [PrsAngketController::class, 'index']);
    Route::patch('data-angket/follow-up/{pendaftar}', [PrsAngketController::class, 'updateFollowUp']);
    Route::get('data-angket/{session}', [PrsAngketController::class, 'show']);
});

Route::prefix('v1/notifications')->middleware(['auth:sanctum', 'token.idle', 'team.context'])->group(function (): void {
    Route::post('fcm-tokens', [FcmDeviceTokenController::class, 'store']);
    Route::delete('fcm-tokens', [FcmDeviceTokenController::class, 'destroy']);
    Route::get('inbox', [NotificationInboxController::class, 'index']);
    Route::patch('inbox/{notificationId}/read', [NotificationInboxController::class, 'markRead']);
    Route::patch('inbox/read-all', [NotificationInboxController::class, 'markAllRead']);
});
