/* Every interface string: English | Korean | Japanese | Traditional Chinese | Indonesian. */
(function(root){'use strict';const rows=`
brand|Language exchange|언어 교환|言語交換|語言交換|Pertukaran bahasa
interface|Interface language|화면 언어|表示言語|介面語言|Bahasa antarmuka
eyebrow|EVENT ORGANIZER|행사 운영|イベント運営|活動安排|PENGELOLA ACARA
title|Language Exchange Rotation Generator|언어 교환 자리 배치 생성기|言語交換グループローテーション|語言交換分組輪替工具|Pengatur Rotasi Pertukaran Bahasa
intro|Create balanced groups, meet more people and keep every rotation on time.|균형 잡힌 그룹을 만들고 더 많은 사람을 만나며 시간에 맞춰 자리를 바꾸세요.|バランスのよいグループで多くの人と交流し、時間どおりに席替えしましょう.|均衡分組、認識更多夥伴，並準時進行每輪換桌。|Atur kelompok seimbang, temui lebih banyak orang, dan rotasi tepat waktu.
privacy|Private by design · No account · Data stays on this device|개인정보 보호 · 계정 불필요 · 기기에 저장|プライバシー重視・アカウント不要・端末内保存|隱私優先・免帳號・資料僅留在本裝置|Privat · Tanpa akun · Data tersimpan di perangkat
settings|Event settings|행사 설정|イベント設定|活動設定|Pengaturan acara
name|Event name|행사 이름|イベント名|活動名稱|Nama acara
date|Event date|행사 날짜|開催日|活動日期|Tanggal acara
time|Starting time|시작 시간|開始時刻|開始時間|Waktu mulai
duration|Total minutes|총 시간(분)|合計時間（分）|總時長（分鐘）|Durasi total (menit)
interval|Rotation minutes|교대 시간(분)|交代間隔（分）|輪替間隔（分鐘）|Interval rotasi (menit)
tables|Number of tables|테이블 수|テーブル数|桌數|Jumlah meja
max|Max people per table|테이블당 최대 인원|1卓の最大人数|每桌最多人數|Maksimum peserta per meja
priority|Optimization priority|최적화 우선순위|優先条件|最佳化優先項目|Prioritas pengaturan
balanced|Balanced arrangement|균형 배치|バランス重視|整體均衡|Seimbang
language|Language balance|언어 균형|言語のバランス|語言均衡|Keseimbangan bahasa
gender|Gender balance|성별 균형|性別のバランス|性別均衡|Keseimbangan gender
repeats|Minimum repeated encounters|반복 만남 최소화|再会の最小化|減少重複配對|Minimalkan pertemuan berulang
rounds|Rounds: {n}|라운드: {n}|ラウンド数：{n}|輪數：{n}|Jumlah ronde: {n}
capacityInfo|Capacity: {n}|정원: {n}|定員：{n}|總容量：{n}|Kapasitas: {n}
generate|Generate arrangement|배치 생성|分け方を生成|產生分組|Buat pengaturan
future|Regenerate future rounds|이후 라운드 재배치|今後のラウンドを再生成|重新安排後續輪次|Atur ulang ronde berikutnya
participants|Participants|참가자|参加者|參加者|Peserta
personName|Name|이름|名前|姓名|Nama
primary|Primary language|주 언어|主な言語|主要語言|Bahasa utama
secondary|Secondary language (optional)|보조 언어(선택)|第二言語（任意）|第二語言（選填）|Bahasa kedua (opsional)
sex|Gender|성별|性別|性別|Gender
M|Male|남성|男性|男性|Laki-laki
F|Female|여성|女性|女性|Perempuan
O|Other|기타|その他|其他|Lainnya
U|Unspecified|미지정|未指定|未指定|Tidak disebutkan
none|None|없음|なし|無|Tidak ada
add|Add participant|참가자 추가|参加者を追加|新增參加者|Tambah peserta
edit|Edit|수정|編集|編輯|Edit
update|Update participant|참가자 수정|参加者を更新|更新參加者|Perbarui peserta
remove|Remove|삭제|削除|移除|Hapus
cancel|Cancel|취소|キャンセル|取消|Batal
custom|Custom languages|사용자 지정 언어|カスタム言語|自訂語言|Bahasa kustom
code|Language code|언어 코드|言語コード|語言代碼|Kode bahasa
languageName|Language name|언어 이름|言語名|語言名稱|Nama bahasa
addLanguage|Add language|언어 추가|言語を追加|新增語言|Tambah bahasa
search|Search participants|참가자 검색|参加者を検索|搜尋參加者|Cari peserta
bulk|Bulk paste / CSV import|일괄 붙여넣기 / CSV 가져오기|一括貼り付け・CSV 読込|批次貼上／匯入 CSV|Tempel massal / impor CSV
bulkHint|One person per line: name, language code, gender (M/F/O/U), secondary language (optional). CSV or tab-separated.|한 줄에 이름, 언어 코드, 성별(M/F/O/U), 보조 언어(선택). CSV 또는 탭 구분.|1行ずつ名前、言語コード、性別（M/F/O/U）、第二言語（任意）。CSV またはタブ区切り。|每行一人：姓名、語言代碼、性別（M/F/O/U）、第二語言（選填）。逗號或 Tab 分隔。|Satu orang per baris: nama, kode bahasa, gender (M/F/O/U), bahasa kedua (opsional). CSV atau tab.
pasteAdd|Add pasted list|붙여넣은 목록 추가|貼り付けた一覧を追加|新增貼上名單|Tambah daftar tempel
csvIn|Import participant CSV|참가자 CSV 가져오기|参加者 CSV を読み込む|匯入參加者 CSV|Impor CSV peserta
sample|Load sample participants|예시 참가자 불러오기|サンプル参加者を読み込む|載入範例參加者|Muat contoh peserta
clear|Clear all|모두 삭제|すべて削除|清除全部|Hapus semua
sessions|Saved sessions|저장된 세션|保存済みセッション|已儲存活動|Sesi tersimpan
sessionName|Session name|세션 이름|セッション名|活動存檔名稱|Nama sesi
selectSession|Choose saved session|저장된 세션 선택|保存済みセッションを選択|選擇已儲存活動|Pilih sesi tersimpan
save|Save session|세션 저장|セッション保存|儲存活動|Simpan sesi
load|Load|불러오기|読み込む|載入|Muat
rename|Rename|이름 변경|名前変更|重新命名|Ubah nama
delete|Delete|삭제|削除|刪除|Hapus
autoSave|Changes are automatically saved in this browser. Saved sessions do not expire.|변경 사항은 브라우저에 자동 저장되며 세션은 만료되지 않습니다.|変更はブラウザーに自動保存され、セッションの有効期限はありません。|變更自動儲存於此瀏覽器，活動存檔不會到期。|Perubahan tersimpan otomatis di browser. Sesi tidak kedaluwarsa.
timer|EVENT TIMER|행사 타이머|イベントタイマー|活動計時器|TIMER ACARA
round|Round {n}|{n}라운드|ラウンド {n}|第 {n} 輪|Ronde {n}
totalRemaining|Total remaining|전체 남은 시간|全体の残り時間|活動剩餘時間|Total waktu tersisa
nextRotation|Next rotation|다음 교대|次の交代|下次輪替時間|Rotasi berikutnya
start|Start|시작|開始|開始|Mulai
pause|Pause|일시 정지|一時停止|暫停|Jeda
resume|Resume|계속|再開|繼續|Lanjut
reset|Reset|초기화|リセット|重設|Reset
prev|Previous round|이전 라운드|前のラウンド|上一輪|Ronde sebelumnya
next|Next round|다음 라운드|次のラウンド|下一輪|Ronde berikutnya
sound|Sound|알림음|通知音|提示音|Suara
arrangement|SEATING ARRANGEMENT|자리 배치|座席配置|分組安排|PENGATURAN TEMPAT DUDUK
fullscreen|Presentation mode|발표 모드|全画面表示|全螢幕展示|Mode presentasi
exitFull|Exit presentation|발표 모드 종료|全画面を終了|離開全螢幕|Keluar presentasi
all|View all rounds|전체 라운드 보기|全ラウンド表示|查看全部輪次|Lihat semua ronde
current|Current round|현재 라운드|現在のラウンド|目前輪次|Ronde saat ini
table|Table|테이블|テーブル|桌|Meja
emptyTable|Empty|빈 테이블|空席|空桌|Kosong
exports|Export and share|내보내기 및 공유|出力と共有|匯出與分享|Ekspor dan bagikan
pngOne|Current round PNG|현재 라운드 PNG|現在のラウンド PNG|目前輪次 PNG|PNG ronde saat ini
pngAll|All rounds PNG|전체 라운드 PNG|全ラウンド PNG|全部輪次 PNG|PNG semua ronde
jsonOut|Export session|세션 내보내기|セッション出力|匯出活動|Ekspor sesi
jsonIn|Import session|세션 가져오기|セッション読込|匯入活動|Impor sesi
csvOut|Export participants|참가자 내보내기|参加者を出力|匯出參加者|Ekspor peserta
csvRounds|Export assignments|배치 내보내기|座席割当を出力|匯出分組名單|Ekspor pembagian
print|Print|인쇄|印刷|列印|Cetak
printOne|Print current round|현재 라운드 인쇄|現在のラウンドを印刷|列印目前輪次|Cetak ronde saat ini
printAll|Print all rounds|전체 라운드 인쇄|全ラウンドを印刷|列印全部輪次|Cetak semua ronde
clipboard|Clipboard|클립보드|クリップボード|剪貼簿|Papan klip
copyOne|Copy current round|현재 라운드 복사|現在のラウンドをコピー|複製目前輪次|Salin ronde saat ini
copyAll|Copy all rounds|전체 라운드 복사|全ラウンドをコピー|複製全部輪次|Salin semua ronde
footer|Use fictional samples or your own participants. Share exported files only with intended recipients.|예시 또는 실제 참가자를 입력하세요. 내보낸 파일은 필요한 사람과만 공유하세요.|架空のサンプルまたは参加者を入力し、出力ファイルは必要な相手にだけ共有してください。|使用虛構範例或自行輸入參加者，匯出檔案請僅分享給指定對象。|Gunakan contoh fiktif atau peserta sendiri. Bagikan ekspor hanya kepada penerima yang dituju.
total|Total: {n}|총 {n}명|合計：{n}名|共 {n} 人|Total: {n}
ready|Ready|준비|準備完了|準備就緒|Siap
running|Running|진행 중|進行中|進行中|Berjalan
paused|Paused|일시 정지|一時停止中|已暫停|Dijeda
complete|Event complete|행사 종료|イベント終了|活動結束|Acara selesai
noPeople|Add at least one participant.|참가자를 한 명 이상 추가하세요.|参加者を1人以上追加してください。|至少新增一位參加者。|Tambahkan minimal satu peserta.
capacity|Not enough seats, or invalid table settings. Increase tables or capacity.|좌석이 부족하거나 설정이 잘못되었습니다.|座席不足または設定が無効です。|座位不足或桌數設定無效，請增加桌數或容量。|Kursi kurang atau pengaturan meja tidak valid. Tambah meja atau kapasitas.
invalidSettings|Use positive whole numbers; maximum 100 rounds and 100 tables.|양의 정수를 입력하세요. 최대 100라운드와 100테이블.|正の整数を入力してください。最大100ラウンド・100卓。|請輸入正整數，最多 100 輪及 100 桌。|Masukkan bilangan bulat positif; maksimal 100 ronde dan 100 meja.
tooMany|This version supports up to 250 participants per event.|이 버전은 행사당 최대 250명을 지원합니다.|このバージョンは1イベント250名まで対応します。|本版本每場活動最多支援 250 人。|Versi ini mendukung maksimal 250 peserta per acara.
badSession|Invalid session or group assignments.|세션 또는 배치 데이터가 올바르지 않습니다.|セッションまたは座席データが無効です。|活動或分組資料無效。|Sesi atau pembagian tidak valid.
invalidImport|Import failed. Check the file format and required fields.|가져오기 실패. 형식과 필수 항목을 확인하세요.|読込失敗。形式と必須項目を確認してください。|匯入失敗，請檢查格式與必填欄位。|Impor gagal. Periksa format dan kolom wajib.
invalidPerson|Enter a name and a valid language.|이름과 올바른 언어를 입력하세요.|名前と有効な言語を入力してください。|請輸入姓名及有效語言。|Masukkan nama dan bahasa yang valid.
invalidLanguage|Enter a new unique language code and name.|새로운 고유 언어 코드와 이름을 입력하세요.|未使用の言語コードと名前を入力してください。|請輸入未使用的語言代碼及名稱。|Masukkan kode dan nama bahasa yang unik.
confirmChange|This change clears the current arrangement and timer. Continue?|현재 배치와 타이머가 초기화됩니다. 계속할까요?|現在の分け方とタイマーがリセットされます。続行しますか？|此變更會清除目前分組及計時器，是否繼續？|Perubahan ini menghapus pengaturan dan timer saat ini. Lanjut?
confirmClear|Remove all participants?|모든 참가자를 삭제할까요?|全参加者を削除しますか？|確定清除所有參加者？|Hapus semua peserta?
confirmSample|Replace participants with fictional samples?|예시 참가자로 교체할까요?|架空のサンプルに置き換えますか？|以虛構範例取代目前參加者？|Ganti peserta dengan contoh fiktif?
confirmDelete|Delete this saved session?|저장된 세션을 삭제할까요?|保存済みセッションを削除しますか？|確定刪除此活動存檔？|Hapus sesi tersimpan ini?
confirmReset|Reset timer and completed-round history?|타이머와 완료 기록을 초기화할까요?|タイマーと完了履歴をリセットしますか？|重設計時器及已完成輪次紀錄？|Reset timer dan riwayat ronde selesai?
confirmLoad|Replace the current draft?|현재 작성 중인 세션을 교체할까요?|現在の下書きを置き換えますか？|取代目前活動草稿？|Ganti draf saat ini?
generated|Generated {n} rounds.|{n}개 라운드를 생성했습니다.|{n}ラウンドを生成しました。|已產生 {n} 輪分組。|{n} ronde berhasil dibuat.
futureDone|Future rounds regenerated; first {n} rounds preserved.|이후 라운드를 재배치했으며 앞의 {n}라운드는 유지했습니다.|今後のラウンドを再生成し、最初の{n}ラウンドを保持しました。|後續輪次已重新安排，保留前 {n} 輪。|Ronde berikutnya diatur ulang; {n} ronde awal dipertahankan.
noFuture|No future rounds to regenerate.|재배치할 이후 라운드가 없습니다.|再生成できる今後のラウンドがありません。|沒有可重新安排的後續輪次。|Tidak ada ronde berikutnya untuk diatur ulang.
noArrangement|Generate an arrangement first.|먼저 배치를 생성하세요.|先に分け方を生成してください。|請先產生分組。|Buat pengaturan terlebih dahulu.
noMatches|No participants found.|참가자를 찾을 수 없습니다.|参加者が見つかりません。|找不到參加者。|Peserta tidak ditemukan.
imported|Imported {n} participants.|{n}명을 가져왔습니다.|{n}名を読み込みました。|已匯入 {n} 位參加者。|{n} peserta diimpor.
saved|Session saved.|세션을 저장했습니다.|セッションを保存しました。|活動已儲存。|Sesi tersimpan.
loaded|Session loaded.|세션을 불러왔습니다.|セッションを読み込みました。|已載入活動。|Sesi dimuat.
renamed|Session renamed.|세션 이름을 변경했습니다.|セッション名を変更しました。|活動已重新命名。|Nama sesi diubah.
deleted|Session deleted.|세션을 삭제했습니다.|セッションを削除しました。|活動存檔已刪除。|Sesi dihapus.
selectFirst|Choose a saved session first.|먼저 저장된 세션을 선택하세요.|先に保存済みセッションを選択してください。|請先選擇活動存檔。|Pilih sesi tersimpan terlebih dahulu.
nameRequired|Enter a session name.|세션 이름을 입력하세요.|セッション名を入力してください。|請輸入活動名稱。|Masukkan nama sesi.
storageError|Browser storage is unavailable or full. Export JSON to keep your data.|브라우저 저장 공간을 사용할 수 없거나 가득 찼습니다. JSON으로 내보내세요.|ブラウザーの保存領域が利用できないか満杯です。JSON出力で保存してください。|瀏覽器儲存空間無法使用或已滿，請匯出 JSON 備份。|Penyimpanan browser tidak tersedia atau penuh. Ekspor JSON untuk cadangan.
copied|Copied to clipboard.|클립보드에 복사했습니다.|クリップボードにコピーしました。|已複製到剪貼簿。|Disalin ke papan klip.
copyError|Could not copy. Use the export buttons instead.|복사할 수 없습니다. 내보내기 기능을 이용하세요.|コピーできません。出力ボタンを使用してください。|無法複製，請改用匯出功能。|Tidak dapat menyalin. Gunakan tombol ekspor.
exported|Export prepared.|내보내기 준비 완료.|出力を準備しました。|匯出檔案已準備。|Ekspor disiapkan.
exportError|Export failed. Try exporting individual rounds.|내보내기 실패. 라운드별로 내보내세요.|出力に失敗しました。各ラウンドを出力してください。|匯出失敗，請嘗試單輪匯出。|Ekspor gagal. Coba ekspor tiap ronde.
repeatCount|Repeated encounters: {n}|반복 만남: {n}|再会回数：{n}|重複相遇次數：{n}|Pertemuan berulang: {n}
pairCount|Distinct pairs: {n}|서로 다른 페어: {n}|異なるペア：{n}|不同配對數：{n}|Pasangan unik: {n}
repeatPairs|Pairs meeting more than once: {n}|두 번 이상 만난 페어: {n}|複数回会うペア：{n}|重複配對組數：{n}|Pasangan yang bertemu ulang: {n}
lowerBound|Unavoidable repeat lower bound: {n}|불가피한 반복 하한: {n}|不可避の再会の下限：{n}|理論最低重複次數：{n}|Batas minimum pengulangan tak terhindarkan: {n}
balanceInfo|Language deviation: {l}; gender deviation: {g}|언어 편차: {l}; 성별 편차: {g}|言語の偏り：{l}、性別の偏り：{g}|語言偏差：{l}；性別偏差：{g}|Deviasi bahasa: {l}; gender: {g}
qualityHint|Zero is ideal. This heuristic does not prove that remaining conflicts are unavoidable.|0이 이상적입니다. 남은 충돌이 불가피하다는 것을 증명하지는 않습니다.|0が理想です。残る偏りが不可避であることを証明するものではありません。|0 為理想值；演算法不保證剩餘衝突皆無法避免。|Nol adalah ideal. Algoritma ini tidak membuktikan konflik tersisa tak terhindarkan.
minutes|{a}–{b} min|{a}–{b}분|{a}～{b}分|{a}–{b} 分鐘|{a}–{b} menit
allRounds|All rounds|전체 라운드|全ラウンド|全部輪次|Semua ronde
EN|English|영어|英語|英語|Inggris
KR|Korean|한국어|韓国語|韓語|Korea
JP|Japanese|일본어|日本語|日語|Jepang
ZH|Mandarin|중국어|中国語（普通話）|華語|Mandarin
ID|Indonesian|인도네시아어|インドネシア語|印尼語|Indonesia
VI|Vietnamese|베트남어|ベトナム語|越南語|Vietnam
TH|Thai|태국어|タイ語|泰語|Thailand
FR|French|프랑스어|フランス語|法語|Prancis
DE|German|독일어|ドイツ語|德語|Jerman
ES|Spanish|스페인어|スペイン語|西班牙語|Spanyol
OTHER|Other|기타|その他|其他|Lainnya
liveEyebrow|LIVE EVENT|실시간 행사|ライブイベント|即時活動|ACARA LANGSUNG
liveTitle|Live attendance|실시간 출석|リアルタイム出席|即時出席管理|Kehadiran langsung
liveEnable|Enable live mode|실시간 모드 활성화|ライブモードを有効化|啟用即時模式|Aktifkan mode langsung
liveIntro|Manage arrivals and departures without resetting the timer or completed rounds.|타이머와 완료된 라운드를 초기화하지 않고 출입을 관리하세요.|タイマーや終了済みラウンドをリセットせずに参加・退出を管理します。|管理遲到與提早離場，不重設計時器或已完成的輪次。|Kelola kedatangan dan kepulangan tanpa mereset timer atau ronde selesai.
liveApply|Apply attendance changes|출석 변경 적용|出席変更の適用|套用出席變更|Terapkan perubahan kehadiran
liveNext|Next round|다음 라운드|次のラウンド|下一輪|Ronde berikutnya
liveNow|Immediately|즉시|すぐに|立即|Langsung
liveManual|Manual seating|수동 배치|手動席配置|手動安排座位|Atur tempat duduk manual
liveAutoTables|Allow extra tables if available|가능하면 추가 테이블 허용|空きがあれば卓を追加|有空間時允許加桌|Izinkan meja tambahan jika tersedia
liveAutoBalance|Automatically regenerate future rounds|이후 라운드 자동 재배치|以降のラウンドを自動再配置|自動重新安排後續輪次|Atur ulang ronde berikutnya otomatis
liveApplyNow|Apply now|지금 적용|今すぐ適用|立即套用|Terapkan sekarang
liveApplyFuture|Update future rounds|이후 라운드 갱신|以降のラウンドを更新|更新後續輪次|Perbarui ronde berikutnya
liveRebalance|Rebalance current round|현재 라운드 재배치|現在のラウンドを再配置|重新平衡本輪|Seimbangkan ulang ronde ini
liveUndo|Undo|실행 취소|元に戻す|復原|Batalkan perubahan
liveRedo|Redo|다시 실행|やり直す|重做|Ulangi perubahan
liveLock|Lock current tables|현재 테이블 잠금|現在の卓を固定|鎖定本輪桌次|Kunci meja ronde ini
liveLockHint|Locked tables keep their seats during manual placement. Departures can still be removed; unlock before rebalancing.|잠긴 테이블은 수동 배치 시 자리를 유지합니다. 퇴장은 반영할 수 있으며 재배치 전 잠금을 해제하세요.|固定卓は手動配置で席を維持します。退出者は除外でき、再配置前に固定を解除してください。|鎖定的桌次在手動安排時維持座位；仍可移除離場者，重新平衡前請解鎖。|Meja terkunci mempertahankan kursi saat pengaturan manual. Peserta pulang tetap dapat dikeluarkan; buka kunci sebelum penyeimbangan ulang.
liveHistory|Attendance history|출석 기록|出席履歴|出席紀錄|Riwayat kehadiran
liveHint|Add participants in the Participants panel. Current seats remain until the next rotation by default. Extra tables require physical space. Use the round viewer to review completed rounds.|참가자 패널에서 추가하세요. 기본값은 다음 교대까지 현재 자리를 유지합니다. 추가 테이블은 실제 공간이 필요합니다. 완료된 라운드는 보기에서 확인하세요.|参加者パネルで追加します。既定では次の交代まで現在の席を維持します。追加卓には実際の空きが必要です。終了済みラウンドは表示機能で確認できます。|請在參加者區新增人員，預設保留座位至下一輪。加桌需有實際空間，已完成輪次可用輪次檢視回顧。|Tambahkan peserta melalui panel Peserta. Secara default kursi tetap sampai rotasi berikutnya. Meja tambahan memerlukan ruang fisik. Lihat ronde selesai melalui penampil ronde.
liveCount|Active: {a} / Registered: {n} / Not seated now: {w}|참여 중: {a} / 등록: {n} / 미배정: {w}|参加中：{a} / 登録：{n} / 未着席：{w}|在場：{a} / 登記：{n} / 尚未入座：{w}|Aktif: {a} / Terdaftar: {n} / Belum duduk: {w}
liveCapacity|Upcoming tables: {n}; seats: {c}|다음 테이블: {n}; 좌석: {c}|次の卓数：{n}、座席：{c}|後續桌數：{n}；座位：{c}|Meja berikutnya: {n}; kursi: {c}
liveExtra|Requires {n} additional physical tables.|실제 테이블 {n}개 추가 필요.|実際に追加の卓が{n}台必要です。|需要額外 {n} 張實體桌。|Memerlukan {n} meja fisik tambahan.
liveOverflow|{n} participants exceed capacity and remain on the waiting list.|정원 초과 {n}명은 대기 명단에 남습니다.|定員超過の{n}人は待機リストに残ります。|超出容量的 {n} 人將留在候補名單。|{n} peserta melebihi kapasitas dan masuk daftar tunggu.
livePending|Changes pending; they will be applied at the next rotation.|변경 대기 중이며 다음 교대 시 적용됩니다.|変更は保留中で次の交代時に適用されます。|變更待套用，下一輪自動生效。|Perubahan tertunda; diterapkan saat rotasi berikutnya.
liveWaiting|Waiting for a seat|자리 대기|着席待ち|等候入座|Menunggu kursi
liveStatus|Attendance status|출석 상태|出席状況|出席狀態|Status kehadiran
liveMove|Move to table|테이블 이동|卓へ移動|移至桌次|Pindah ke meja
live_active|Active / present|참여 중|参加中|在場|Aktif / hadir
live_notArrived|Not arrived|미도착|未到着|尚未到場|Belum datang
live_away|Temporarily away|잠시 자리 비움|一時離席|暫時離席|Keluar sementara
live_left|Left event|퇴장|退出済み|已離場|Pulang
liveFinished|The event has finished. Reset to start a new event.|행사가 끝났습니다. 새 행사는 초기화하세요.|イベントが終了しました。新規開始にはリセットしてください。|活動已結束，請重設以開始新活動。|Acara selesai. Reset untuk memulai acara baru.
livePast|Completed rounds cannot be changed.|완료된 라운드는 변경할 수 없습니다.|終了済みラウンドは変更できません。|已完成的輪次不可變更。|Ronde selesai tidak dapat diubah.
liveEditLocked|Participant details are locked after the event starts; change attendance instead.|행사 시작 후 참가자 정보는 잠깁니다. 출석 상태를 변경하세요.|開始後は参加者情報を編集できません。出席状況を変更してください。|活動開始後鎖定參加者資料，請改用出席狀態。|Detail peserta terkunci setelah acara dimulai; ubah status kehadiran.
liveSettingsLocked|Schedule and base capacity are locked during a live event. Use extra tables or reset explicitly.|실시간 행사 중 일정과 기본 정원은 잠깁니다. 추가 테이블을 사용하거나 초기화하세요.|ライブ中は日程と基本定員を固定します。卓を追加するか明示的にリセットしてください。|活動進行中鎖定時程與基本容量，請加桌或明確重設。|Jadwal dan kapasitas dasar terkunci selama acara. Gunakan meja tambahan atau reset secara sengaja.
liveMoveError|Cannot move to a full or locked table.|가득 찼거나 잠긴 테이블로 이동할 수 없습니다.|満席または固定卓には移動できません。|無法移至已滿或鎖定的桌次。|Tidak bisa pindah ke meja penuh atau terkunci.
liveUnlockFirst|Unlock current tables before rebalancing.|재배치 전에 현재 테이블 잠금을 해제하세요.|再配置前に現在の卓の固定を解除してください。|重新平衡前請先解鎖本輪桌次。|Buka kunci meja sebelum menyeimbangkan ulang.
liveDisableConfirm|Disable live mode and reset the arrangement? All registered participants will become active.|실시간 모드를 끄고 배치를 초기화할까요? 모든 등록자가 참여 상태가 됩니다.|ライブモードを無効にして配置をリセットしますか？全登録者が参加状態になります。|停用即時模式並重設分組？所有登記者將恢復在場。|Nonaktifkan mode langsung dan reset susunan? Semua peserta terdaftar menjadi aktif.
live_arrived|Just arrived|방금 도착|到着したばかり|剛到場|Baru datang
live_returned|Returned|복귀함|復帰|已返回|Kembali hadir
liveUpdated|Live arrangement updated. Timer unchanged.|실시간 배치가 갱신되었습니다. 타이머는 유지됩니다.|ライブ配置を更新しました。タイマーは変更していません。|已更新即時安排，計時器不變。|Susunan langsung diperbarui. Timer tidak berubah.
`;
const locales=['en','ko','ja','zh','id'],dict=Object.fromEntries(rows.trim().split('\n').map(line=>{const [key,...values]=line.split('|');if(values.length!==5)throw Error('Translation '+key);return[key,values]}));function translate(locale,key,vars={}){const i=locales.indexOf(locale);return (dict[key]?.[i<0?0:i]??key).replace(/\{(\w+)\}/g,(_,k)=>String(vars[k]??''))}root.I18n={locales,dict,translate};})(globalThis);
