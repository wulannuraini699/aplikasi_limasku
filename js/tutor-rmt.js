/* js/tutor-rmt.js — Asisten Belajar LimasKu (Model RMT & Manajemen Cognitive Load) */
(function () {
  const STATE = {
    isOpen: false,
    rmtPhase: 1, // 1: Cognitive Development, 2: Content as Process, 3: Conceptual Construction
    loadMode: "Normal", // "Sederhana", "Normal", "Tantangan"
    history: [
      {
        role: "assistant",
        content:
          "Halo! Aku Tutor LimasKu. Sedang bingung di bagian soal cerita atau rumus limas yang mana? Ceritakan soalnya, kita pecahkan pelan-pelan bareng ya!"
      }
    ]
  };

  const RMT_LABELS = {
    1: "1. Pahami Masalah",
    2: "2. Hubungkan Konsep",
    3: "3. Simpulkan & Cek"
  };

  function injectStyles() {
    const style = document.createElement("style");
    style.textContent = `
      .rmt-fab {
        position: fixed; right: 18px; bottom: 18px; z-index: 9998;
        background: #2563eb; color: #fff; border: none; border-radius: 999px;
        padding: 12px 18px; font-weight: 600; font-size: 14px; cursor: pointer;
        box-shadow: 0 6px 20px rgba(37, 99, 235, 0.35); display: flex; align-items: center; gap: 8px;
      }
      .rmt-fab:hover { background: #1d4ed8; }
      .rmt-panel {
        position: fixed; right: 18px; bottom: 76px; width: 370px; max-width: calc(100vw - 36px);
        height: 520px; max-height: calc(100vh - 100px); z-index: 9999;
        background: #ffffff; color: #111827; border: 1px solid #e5e7eb; border-radius: 16px;
        box-shadow: 0 12px 32px rgba(0,0,0,0.18); display: none; flex-direction: column; overflow: hidden;
        font-family: inherit;
      }
      @media (prefers-color-scheme: dark) {
        .rmt-panel { background: #161d27; color: #f3f4f6; border-color: #2d3748; }
        .rmt-msg-ai { background: #1f2937 !important; color: #f3f4f6 !important; }
        .rmt-input-area, .rmt-header-sub { background: #0f141b !important; border-color: #2d3748 !important; }
        .rmt-input { background: #1f2937 !important; color: #fff !important; border-color: #374151 !important; }
      }
      .rmt-panel.open { display: flex; }
      .rmt-header {
        background: #2563eb; color: #fff; padding: 12px 14px;
        display: flex; justify-content: space-between; align-items: center;
      }
      .rmt-header h4 { margin: 0; font-size: 15px; }
      .rmt-close { background: none; border: none; color: #fff; font-size: 18px; cursor: pointer; }
      .rmt-header-sub {
        padding: 8px 12px; background: #f8fafc; border-bottom: 1px solid #e5e7eb; font-size: 11px;
      }
      .rmt-phases { display: flex; gap: 4px; margin-bottom: 6px; }
      .rmt-phase-btn {
        flex: 1; padding: 4px 6px; border-radius: 6px; border: 1px solid #cbd5e1;
        background: transparent; color: inherit; font-size: 10px; cursor: pointer; text-align: center;
      }
      .rmt-phase-btn.active { background: #2563eb; color: #fff; border-color: #2563eb; font-weight: 600; }
      .rmt-load-row { display: flex; justify-content: space-between; align-items: center; }
      .rmt-load-select { font-size: 11px; padding: 2px 6px; border-radius: 6px; }
      .rmt-messages {
        flex: 1; overflow-y: auto; padding: 12px; display: flex; flex-direction: column; gap: 10px; font-size: 13.5px; line-height: 1.5;
      }
      .rmt-msg { padding: 10px 13px; border-radius: 12px; max-width: 88%; white-space: pre-wrap; word-wrap: break-word; }
      .rmt-msg-user { align-self: flex-end; background: #2563eb; color: #fff; border-bottom-right-radius: 2px; }
      .rmt-msg-ai { align-self: flex-start; background: #f1f5f9; color: #1e293b; border-bottom-left-radius: 2px; }
      .rmt-quick-chips {
        display: flex; gap: 6px; overflow-x: auto; padding: 6px 10px; border-top: 1px solid #e5e7eb;
      }
      .rmt-chip {
        white-space: nowrap; font-size: 11px; padding: 4px 9px; border-radius: 999px;
        border: 1px solid #93c5fd; background: rgba(37, 99, 235, 0.08); color: #2563eb; cursor: pointer;
      }
      .rmt-input-area {
        display: flex; gap: 6px; padding: 10px; border-top: 1px solid #e5e7eb; background: #fff;
      }
      .rmt-input {
        flex: 1; padding: 8px 10px; border: 1px solid #cbd5e1; border-radius: 8px; font-size: 13px;
      }
      .rmt-send {
        background: #2563eb; color: #fff; border: none; border-radius: 8px; padding: 0 14px; font-weight: 600; cursor: pointer;
      }
    `;
    document.head.appendChild(style);
  }

  function renderUI() {
    const fab = document.createElement("button");
    fab.className = "rmt-fab";
    fab.innerHTML = "💡 Tutor RMT";
    fab.onclick = () => {
      STATE.isOpen = !STATE.isOpen;
      panel.classList.toggle("open", STATE.isOpen);
    };

    const panel = document.createElement("div");
    panel.className = "rmt-panel";
    panel.innerHTML = `
      <div class="rmt-header">
        <h4>Tutor Literasi Matematika (RMT)</h4>
        <button class="rmt-close" id="rmtCloseBtn">&times;</button>
      </div>
      <div class="rmt-header-sub">
        <div class="rmt-phases" id="rmtPhases">
          <button class="rmt-phase-btn active" data-phase="1">1. Pahami</button>
          <button class="rmt-phase-btn" data-phase="2">2. Proses</button>
          <button class="rmt-phase-btn" data-phase="3">3. Simpulkan</button>
        </div>
        <div class="rmt-load-row">
          <span>Beban Kognitif (Scaffolding):</span>
          <select id="rmtLoadSelect" class="rmt-load-select">
            <option value="Sederhana">Bantuan Ekstra (Pecah Kecil)</option>
            <option value="Normal" selected>Bimbingan Bertahap</option>
            <option value="Tantangan">Mandiri (Cek Konsep)</option>
          </select>
        </div>
      </div>
      <div class="rmt-messages" id="rmtMessages"></div>
      <div class="rmt-quick-chips">
        <button class="rmt-chip" data-prompt="Aku bingung mulai dari mana untuk soal ini.">Bingung mulai dari mana</button>
        <button class="rmt-chip" data-prompt="Bantu aku mengidentifikasi apa yang diketahui dan ditanya.">Cek diketahui & ditanya</button>
        <button class="rmt-chip" data-prompt="Apakah langkah perhitunganku sudah benar?">Cek langkahku</button>
      </div>
      <form class="rmt-input-area" id="rmtForm">
        <input type="text" class="rmt-input" id="rmtInput" placeholder="Tulis soal atau jawabanmu..." autocomplete="off" required />
        <button type="submit" class="rmt-send">Kirim</button>
      </form>
    `;

    document.body.appendChild(fab);
    document.body.appendChild(panel);

    document.getElementById("rmtCloseBtn").onclick = () => {
      STATE.isOpen = false;
      panel.classList.remove("open");
    };

    document.querySelectorAll(".rmt-phase-btn").forEach((btn) => {
      btn.onclick = () => {
        document.querySelectorAll(".rmt-phase-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        STATE.rmtPhase = Number(btn.dataset.phase);
      };
    });

    document.getElementById("rmtLoadSelect").onchange = (e) => {
      STATE.loadMode = e.target.value;
    };

    document.querySelectorAll(".rmt-chip").forEach((chip) => {
      chip.onclick = () => sendMessage(chip.dataset.prompt);
    });

    document.getElementById("rmtForm").onsubmit = (e) => {
      e.preventDefault();
      const input = document.getElementById("rmtInput");
      const text = input.value.trim();
      if (!text) return;
      input.value = "";
      sendMessage(text);
    };

    renderMessages();
  }

  function formatPesanRapi(teks) {
    return teks
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\$\\rightarrow\$/g, "→")
      .replace(/\\rightarrow/g, "→")
      .replace(/\$([^$]+)\$/g, "$1")
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/\*(.+?)\*/g, "<em>$1</em>")
      .replace(/^---$/gm, "<hr style='border:none;border-top:1px solid #cbd5e1;margin:6px 0;'>");
  }

  function renderMessages() {
    const container = document.getElementById("rmtMessages");
    container.innerHTML = "";
    STATE.history.forEach((m) => {
      const div = document.createElement("div");
      div.className = `rmt-msg ${m.role === "user" ? "rmt-msg-user" : "rmt-msg-ai"}`;
      if (m.role === "assistant") {
        div.innerHTML = formatPesanRapi(m.content);
      } else {
        div.textContent = m.content;
      }
      container.appendChild(div);
    });
    container.scrollTop = container.scrollHeight;
  }

  async function sendMessage(text) {
    STATE.history.push({ role: "user", content: text });
    renderMessages();

    STATE.history.push({ role: "assistant", content: "Sedang menyusun pertanyaan pancingan..." });
    renderMessages();

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: STATE.history.slice(0, -1),
          rmtPhase: RMT_LABELS[STATE.rmtPhase],
          cognitiveLoad: STATE.loadMode
        })
      });

      const data = await res.json();
      STATE.history.pop();

      if (!res.ok) throw new Error(data.error || "Gagal terhubung ke server AI.");
      STATE.history.push({ role: "assistant", content: data.reply });
    } catch (err) {
      STATE.history.pop();
      STATE.history.push({
        role: "assistant",
        content: "Detail Error: " + err.message
      });
    }
    renderMessages();
  }

  document.addEventListener("DOMContentLoaded", () => {
    injectStyles();
    renderUI();
  });
})();