// ========================================
// 1. AMBIL SEMUA ELEMENT DARI HTML
// ========================================

// Ambil input tempat menulis tugas
const taskInput = document.getElementById("taskInput");

// Ambil tombol tambah
const addBtn = document.getElementById("addBtn");

// Ambil tempat daftar tugas
const taskList = document.getElementById("taskList");

// Ambil tempat pesan kosong
const emptyState = document.getElementById("emptyState");

// Ambil tempat total tugas
const totalCount = document.getElementById("totalCount");

// Ambil tempat tugas selesai
const doneCount = document.getElementById("doneCount");

// Ambil tempat tanggal
const today = document.getElementById("today");

// Ambil tombol hapus semua tugas selesai
const clearCompleted = document.getElementById("clearCompleted");


// ========================================
// 2. DATA TUGAS
// ========================================

// Array untuk menyimpan semua tugas
// Kalau ada data di Local Storage, pakai itu. Kalau tidak, buat array kosong
let tasks = JSON.parse(localStorage.getItem("todo-list")) || [];

// Filter saat ini: "all", "active", atau "completed"
let currentFilter = "all";


// ========================================
// 3. TAMPILKAN TANGGAL
// ========================================

// Buat objek tanggal baru
const now = new Date();

// Format tanggal ke Bahasa Indonesia
const tanggalFormat = now.toLocaleDateString("id-ID", {
    weekday: "long",     // Senin, Selasa, dll
    day: "numeric",      // 1, 2, 3, dst
    month: "long",       // Januari, Februari, dst
    year: "numeric"      // 2024, 2025, dst
});

// Tampilkan tanggal di HTML
today.textContent = tanggalFormat;


// ========================================
// 4. FUNGSI SIMPAN DATA
// ========================================

// Fungsi untuk menyimpan tugas ke Local Storage
function saveTasks() {
    // Ubah array tasks menjadi string JSON
    const dataJSON = JSON.stringify(tasks);
    
    // Simpan ke Local Storage dengan nama "todo-list"
    localStorage.setItem("todo-list", dataJSON);
}


// ========================================
// 5. FUNGSI TAMBAH TUGAS
// ========================================

function addTask() {
    // Ambil teks dari input dan bersihkan spasi di ujung
    const text = taskInput.value.trim();

    // Kalau teks kosong, jangan lanjut
    if (text === "") {
        // Kasih efek merah biar tahu harus diisi
        taskInput.style.borderColor = "red";
        setTimeout(() => {
            taskInput.style.borderColor = "#ddd";
        }, 1000);
        
        // Fokus ke input
        taskInput.focus();
        return;
    }

    // Buat objek tugas baru
    const newTask = {
        id: Date.now(),           // ID unik dari waktu sekarang
        text: text,               // Teks tugas
        completed: false,         // Belum selesai
        createdAt: new Date()     // Waktu dibuat
    };

    // Masukkan ke array tasks
    tasks.push(newTask);

    // Kosongkan input
    taskInput.value = "";

    // Simpan ke Local Storage
    saveTasks();

    // Tampilkan ulang daftar tugas
    renderTasks();

    // Fokus ke input lagi
    taskInput.focus();
}


// ========================================
// 6. FUNGSI TANDAI SELESAI
// ========================================

function toggleTask(id) {
    // Cari tugas dengan ID yang cocok
    // Lalu ubah status completed-nya (true jadi false, false jadi true)
    tasks = tasks.map(task => {
        if (task.id === id) {
            return {
                ...task,              // Salin semua data tugas
                completed: !task.completed  // Balik status selesai
            };
        }
        return task;  // Kalau bukan tugas yang dicari, tetap sama
    });

    // Simpan perubahan
    saveTasks();

    // Tampilkan ulang
    renderTasks();
}


// ========================================
// 7. FUNGSI HAPUS TUGAS
// ========================================

function deleteTask(id) {
    // Tanya dulu yakin atau tidak
    const yakin = confirm("Yakin mau hapus tugas ini?");
    
    if (!yakin) {
        return;  // Batal hapus
    }

    // Filter: ambil semua tugas yang ID-nya TIDAK sama dengan id yang dihapus
    tasks = tasks.filter(task => task.id !== id);

    // Simpan perubahan
    saveTasks();

    // Tampilkan ulang
    renderTasks();
}


// ========================================
// 8. FUNGSI FILTER TUGAS
// ========================================

function getFilteredTasks() {
    // Kalau filter = "active", tampilkan yang belum selesai
    if (currentFilter === "active") {
        return tasks.filter(task => task.completed === false);
    }
    
    // Kalau filter = "completed", tampilkan yang sudah selesai
    if (currentFilter === "completed") {
        return tasks.filter(task => task.completed === true);
    }
    
    // Kalau filter = "all", tampilkan semua
    return tasks;
}


// ========================================
// 9. FUNGSI TAMPILKAN TUGAS
// ========================================

function renderTasks() {
    // 1. Kosongkan daftar tugas di HTML
    taskList.innerHTML = "";

    // 2. Ambil tugas yang sudah di-filter
    const filteredTasks = getFilteredTasks();

    // 3. Kalau tidak ada tugas, tampilkan pesan kosong
    if (filteredTasks.length === 0) {
        emptyState.style.display = "block";
    } else {
        emptyState.style.display = "none";
    }

    // 4. Loop untuk setiap tugas
    filteredTasks.forEach(task => {
        // Buat elemen <li>
        const li = document.createElement("li");
        li.className = "task";
        
        // Kalau tugas selesai, tambahkan class "completed"
        if (task.completed) {
            li.classList.add("completed");
        }

        // --- TOMBOL CHECK ---
        const checkBtn = document.createElement("button");
        checkBtn.className = "check";
        checkBtn.textContent = task.completed ? "✓" : "";  // Tampilkan centang kalau selesai
        checkBtn.addEventListener("click", function() {
            toggleTask(task.id);  // Panggil fungsi toggle
        });

        // --- TEKS TUGAS ---
        const textSpan = document.createElement("span");
        textSpan.className = "task-text";
        textSpan.textContent = task.text;

        // --- TOMBOL HAPUS ---
        const deleteBtn = document.createElement("button");
        deleteBtn.className = "delete-btn";
        deleteBtn.textContent = "Hapus";
        deleteBtn.addEventListener("click", function() {
            deleteTask(task.id);  // Panggil fungsi hapus
        });

        // Gabungkan semua ke <li>
        li.appendChild(checkBtn);
        li.appendChild(textSpan);
        li.appendChild(deleteBtn);

        // Masukkan <li> ke daftar tugas
        taskList.appendChild(li);
    });

    // 5. Update statistik
    const total = tasks.length;
    const done = tasks.filter(task => task.completed).length;

    totalCount.textContent = total;
    doneCount.textContent = done;
}


// ========================================
// 10. EVENT LISTENERS
// ========================================

// Saat tombol tambah diklik
addBtn.addEventListener("click", addTask);

// Saat tombol Enter ditekan di input
taskInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        addTask();
    }
});

// Tombol filter
document.querySelectorAll(".filter-btn").forEach(function(button) {
    button.addEventListener("click", function() {
        // Hapus class "active" dari semua tombol filter
        document.querySelectorAll(".filter-btn").forEach(function(btn) {
            btn.classList.remove("active");
        });

        // Tambahkan class "active" ke tombol yang diklik
        button.classList.add("active");

        // Ambil nilai filter dari atribut data-filter
        currentFilter = button.dataset.filter;

        // Tampilkan ulang tugas
        renderTasks();
    });
});

// Tombol hapus semua tugas selesai
clearCompleted.addEventListener("click", function() {
    // Cek apakah ada tugas yang selesai
    const completedTasks = tasks.filter(task => task.completed);
    
    if (completedTasks.length === 0) {
        alert("Tidak ada tugas yang selesai!");
        return;
    }

    // Tanya yakin
    const yakin = confirm(`Hapus ${completedTasks.length} tugas yang sudah selesai?`);
    
    if (!yakin) {
        return;
    }

    // Filter: ambil hanya tugas yang BELUM selesai
    tasks = tasks.filter(task => !task.completed);

    // Simpan
    saveTasks();

    // Tampilkan ulang
    renderTasks();
});


// ========================================
// 11. JALANKAN PERTAMA KALI
// ========================================

// Tampilkan tugas saat halaman dimuat
renderTasks();

// Tampilkan pesan di console untuk belajar
console.log("✅ To-Do List siap digunakan!");
console.log("📝 Jumlah tugas:", tasks.length);
console.log("💡 Tips: Tekan Enter untuk tambah tugas");