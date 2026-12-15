// =========================================================================
// STATE APLIKASI & DATASET BAWAAN / CSV PARSER HEMAT MEMORI
// =========================================================================

let rawBooks = [];
let sortedBooks = [];
let lastSortMs = 0;
let chartInstance = null;

const linearStrategy = new LinearSearchStrategy();
const binaryStrategy = new BinarySearchStrategy();
const searchContext = new BookSearchContext(linearStrategy);

function generateDefaultBooks(count = 1000) {
  const categories = ["Fiction", "History", "Science", "Technology", "Biography", "Philosophy"];
  const publishers = ["Penguin Books", "HarperCollins", "Oxford Press", "Gramedia", "O'Reilly Media"];
  const list = [];
  for (let i = 1; i <= count; i++) {
    list.push({
      title: `Buku ${String(i).padStart(4, "0")}`,
      authors: `Author ${i}`,
      category: categories[i % categories.length],
      publisher: publishers[i % publishers.length]
    });
  }
  return list;
}

function loadBooks(books, label) {
  rawBooks = books;
  const t0 = performance.now();
  sortedBooks = mergeSortByTitle(rawBooks);
  lastSortMs = performance.now() - t0;

  document.getElementById("datasetStatus").textContent =
    `${label}: ${rawBooks.length.toLocaleString("id-ID")} buku`;
  document.getElementById("sortCostInfo").textContent =
    `Waktu pre-sorting (Merge Sort): ${lastSortMs.toFixed(2)} ms`;

  renderPreviewTable();
}

function renderPreviewTable() {
  const tbody = document.getElementById("previewTableBody");
  tbody.innerHTML = "";
  const limit = Math.min(rawBooks.length, 100);
  for (let i = 0; i < limit; i++) {
    const b = rawBooks[i];
    const tr = document.createElement("tr");
    tr.className = "hover:bg-blue-50 cursor-pointer";
    tr.onclick = () => {
      document.getElementById("searchInput").value = b.title;
    };
    tr.innerHTML = `
      <td class="px-4 py-2 text-slate-400">${i + 1}</td>
      <td class="px-4 py-2 font-medium text-slate-800">${escapeHtml(b.title)}</td>
      <td class="px-4 py-2 text-slate-600">${escapeHtml(b.authors)}</td>
      <td class="px-4 py-2 text-slate-600">${escapeHtml(b.category)}</td>
      <td class="px-4 py-2 text-slate-600">${escapeHtml(b.publisher)}</td>
    `;
    tbody.appendChild(tr);
  }
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Parser CSV aman untuk teks multiline di dalam tanda kutip tanpa boros RAM
function parseCsvRows(text, maxRows = 5000) {
  const rows = [];
  let currentRow = [];
  let currentVal = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '"') {
      if (inQuotes && text[i + 1] === '"') {
        currentVal += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (c === "," && !inQuotes) {
      currentRow.push(currentVal);
      currentVal = "";
    } else if ((c === "\n" || c === "\r") && !inQuotes) {
      if (c === "\r" && text[i + 1] === "\n") i++;
      currentRow.push(currentVal);
      if (currentRow.some((cell) => cell.trim() !== "")) {
        rows.push(currentRow);
        if (rows.length > maxRows) break;
      }
      currentRow = [];
      currentVal = "";
    } else {
      currentVal += c;
    }
  }
  return rows;
}

function processCsvText(text, label = "Books Dataset (Kaggle)") {
  const rows = parseCsvRows(text, 5000);
  if (rows.length < 2) {
    alert("File CSV kosong atau format tidak terbaca.");
    return;
  }

  const headers = rows[0].map((h) => h.replace(/^\uFEFF/, "").trim().toLowerCase());
  const findCol = (key) => {
    for (let i = 0; i < headers.length; i++) {
      if (headers[i] === key || headers[i].includes(key)) return i;
    }
    return -1;
  };

  const titleIdx = findCol("title");
  const authorIdx = findCol("authors");
  const categoryIdx = findCol("category");
  const publisherIdx = findCol("publisher");

  if (titleIdx === -1) {
    alert("Kolom 'Title' tidak ditemukan di file CSV.");
    return;
  }

  const parsed = [];
  for (let i = 1; i < rows.length; i++) {
    const cols = rows[i];
    const title = (cols[titleIdx] || "").trim();
    if (!title) continue;
    parsed.push({
      title,
      authors: (cols[authorIdx] || "-").trim() || "-",
      category: (cols[categoryIdx] || "-").trim() || "-",
      publisher: (cols[publisherIdx] || "-").trim() || "-"
    });
  }

  loadBooks(parsed, label);
}

document.getElementById("csvFileInput").addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;

  // Ambil maksimal 4 MB pertama agar tidak Out of Memory (~4.000-5.000 buku)
  const maxBytes = 4 * 1024 * 1024;
  const fileSlice = file.size > maxBytes ? file.slice(0, maxBytes) : file;

  const reader = new FileReader();
  reader.onload = (ev) => {
    processCsvText(ev.target.result, "Books Dataset (Kaggle)");
  };
  reader.readAsText(fileSlice);
});

// =========================================================================
// INTERAKSI PENCARIAN & BENCHMARK
// =========================================================================

function switchTab(tab) {
  const isSearch = tab === "search";
  document.getElementById("tabSearch").classList.toggle("hidden", !isSearch);
  document.getElementById("tabBenchmark").classList.toggle("hidden", isSearch);

  document.getElementById("tabBtnSearch").className = isSearch
    ? "px-5 py-2.5 text-sm font-semibold border-b-2 border-blue-700 text-blue-700"
    : "px-5 py-2.5 text-sm font-semibold border-b-2 border-transparent text-slate-500 hover:text-slate-800";

  document.getElementById("tabBtnBenchmark").className = !isSearch
    ? "px-5 py-2.5 text-sm font-semibold border-b-2 border-blue-700 text-blue-700"
    : "px-5 py-2.5 text-sm font-semibold border-b-2 border-transparent text-slate-500 hover:text-slate-800";
}

function fillQuickCase(type) {
  const algo = document.getElementById("algoSelect").value;
  const data = algo === "binary" ? sortedBooks : rawBooks;
  if (data.length === 0) return;

  let title = "";
  if (type === "best") {
    title = algo === "binary"
      ? data[Math.floor((data.length - 1) / 2)].title
      : data[0].title;
  } else if (type === "average") {
    title = algo === "binary"
      ? data[Math.floor(data.length / 4)].title
      : data[Math.floor(data.length / 2)].title;
  } else {
    title = "___BUKU_TIDAK_ADA_DI_DATASET___";
  }
  document.getElementById("searchInput").value = title;
  handleSearch();
}

function handleSearch() {
  const query = document.getElementById("searchInput").value.trim();
  if (!query) {
    alert("Masukkan judul buku terlebih dahulu.");
    return;
  }

  const algo = document.getElementById("algoSelect").value;
  let result;
  if (algo === "binary") {
    searchContext.setStrategy(binaryStrategy);
    result = searchContext.executeSearch(sortedBooks, query);
  } else {
    searchContext.setStrategy(linearStrategy);
    result = searchContext.executeSearch(rawBooks, query);
  }

  document.getElementById("searchResultCard").classList.remove("hidden");
  document.getElementById("resAlgo").textContent = result.algorithm;
  document.getElementById("resSteps").textContent = `${result.comparisons} langkah`;
  document.getElementById("resTime").textContent = `${result.durationMs.toFixed(5)} ms`;

  const detailEl = document.getElementById("resBookDetail");
  if (result.found) {
    detailEl.className = "p-4 rounded-lg border bg-emerald-50 border-emerald-200 text-sm space-y-1";
    detailEl.innerHTML = `
      <p class="font-bold text-emerald-800">Buku Ditemukan (Indeks: ${result.index})</p>
      <p><span class="font-semibold">Title:</span> ${escapeHtml(result.book.title)}</p>
      <p><span class="font-semibold">Authors:</span> ${escapeHtml(result.book.authors)}</p>
      <p><span class="font-semibold">Category:</span> ${escapeHtml(result.book.category)}</p>
      <p><span class="font-semibold">Publisher:</span> ${escapeHtml(result.book.publisher)}</p>
    `;
  } else {
    detailEl.className = "p-4 rounded-lg border bg-rose-50 border-rose-200 text-sm";
    detailEl.innerHTML = `<p class="font-bold text-rose-700">Buku tidak ditemukan dalam koleksi.</p>`;
  }
}

function createSample(source, n) {
  const sample = [];
  for (let i = 0; i < n; i++) {
    sample.push(source[i % source.length]);
  }
  return sample;
}

function runBenchmark() {
  const sizes = [100, 200, 400, 600, 800, 1000];
  const caseType = document.getElementById("caseSelect").value;
  const repeat = 100;

  const labels = [];
  const linearTimes = [];
  const binaryTimes = [];
  const tbody = document.getElementById("benchmarkTableBody");
  tbody.innerHTML = "";

  for (const n of sizes) {
    const sample = createSample(rawBooks, n);
    const sortedSample = mergeSortByTitle(sample);

    let targetLinear, targetBinary;
    if (caseType === "best") {
      targetLinear = sample[0].title;
      targetBinary = sortedSample[Math.floor((n - 1) / 2)].title;
    } else if (caseType === "average") {
      targetLinear = sample[Math.floor(n / 2)].title;
      targetBinary = sortedSample[Math.floor(n / 4)].title;
    } else {
      targetLinear = "___BUKU_TIDAK_ADA_DI_DATASET___";
      targetBinary = "___BUKU_TIDAK_ADA_DI_DATASET___";
    }

    let totalLinearMs = 0, linearSteps = 0;
    searchContext.setStrategy(linearStrategy);
    for (let r = 0; r < repeat; r++) {
      const res = searchContext.executeSearch(sample, targetLinear);
      totalLinearMs += res.durationMs;
      linearSteps = res.comparisons;
    }

    let totalBinaryMs = 0, binarySteps = 0;
    searchContext.setStrategy(binaryStrategy);
    for (let r = 0; r < repeat; r++) {
      const res = searchContext.executeSearch(sortedSample, targetBinary);
      totalBinaryMs += res.durationMs;
      binarySteps = res.comparisons;
    }

    const avgLinear = totalLinearMs / repeat;
    const avgBinary = totalBinaryMs / repeat;

    labels.push(`n = ${n}`);
    linearTimes.push(Number(avgLinear.toFixed(6)));
    binaryTimes.push(Number(avgBinary.toFixed(6)));

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td class="px-4 py-2.5 font-semibold">${n}</td>
      <td class="px-4 py-2.5 text-rose-700">${avgLinear.toFixed(5)}</td>
      <td class="px-4 py-2.5">${linearSteps}</td>
      <td class="px-4 py-2.5 text-blue-700">${avgBinary.toFixed(5)}</td>
      <td class="px-4 py-2.5">${binarySteps}</td>
    `;
    tbody.appendChild(tr);
  }

  renderChart(labels, linearTimes, binaryTimes, caseType);
}

function renderChart(labels, linearTimes, binaryTimes, caseType) {
  const ctx = document.getElementById("benchmarkChart").getContext("2d");
  if (chartInstance) chartInstance.destroy();

  const whiteBgPlugin = {
    id: "customCanvasBackgroundColor",
    beforeDraw: (chart) => {
      const { ctx } = chart;
      ctx.save();
      ctx.globalCompositeOperation = "destination-over";
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, chart.width, chart.height);
      ctx.restore();
    }
  };

  chartInstance = new Chart(ctx, {
    type: "line",
    data: {
      labels,
      datasets: [
        {
          label: "Linear Search (Iteratif) - ms",
          data: linearTimes,
          borderColor: "#dc2626",
          backgroundColor: "rgba(220, 38, 38, 0.1)",
          tension: 0.2,
          borderWidth: 2
        },
        {
          label: "Binary Search (Rekursif) - ms",
          data: binaryTimes,
          borderColor: "#2563eb",
          backgroundColor: "rgba(37, 99, 235, 0.1)",
          tension: 0.2,
          borderWidth: 2
        }
      ]
    },
    options: {
      responsive: true,
      plugins: {
        title: {
          display: true,
          text: `Perbandingan Waktu Eksekusi (${caseType.toUpperCase()} CASE)`
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          title: { display: true, text: "Waktu Eksekusi (ms)" }
        },
        x: {
          title: { display: true, text: "Ukuran Data (n)" }
        }
      }
    },
    plugins: [whiteBgPlugin]
  });
}

function downloadChartPng() {
  if (!chartInstance) {
    alert("Jalankan benchmark terlebih dahulu sebelum mengunduh grafik.");
    return;
  }
  const link = document.createElement("a");
  link.download = `grafik_benchmark_${document.getElementById("caseSelect").value}.png`;
  link.href = document.getElementById("benchmarkChart").toDataURL("image/png");
  link.click();
}

// Muat dataset bawaan saat awal dibuka (aman di file:// maupun Live Server)
loadBooks(generateDefaultBooks(1000), "Dataset Bawaan");
