(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);

  // ---------------------------------------------------------------- content
  const SUGGESTIONS = {
    partner: [
      "I know I hurt you, and I hate that I did. You mean the world to me, and I should have treated you better. I'm really, truly sorry.",
      "I've been replaying what happened and I feel awful. You deserve so much better than how I acted. Can we talk? I miss us.",
      "I was wrong, and I'm not going to make excuses. I love you, and I'm going to show you I can do better.",
    ],
    friend: [
      "Hey, I've been a bad friend lately and I know it. You've always been there for me, and I wasn't there for you. I'm sorry.",
      "I messed up, and I'm sorry. Our friendship means way more to me than whatever that was about. Forgive me?",
      "I said things I didn't mean. You're one of my favorite people, and I'd hate to lose you over something so silly.",
    ],
    family: [
      "I'm sorry for how I acted. I know I don't say it enough, but I love you and I'm grateful for everything you do.",
      "I was out of line and I regret it. Family is everything to me, and I want to make this right.",
      "I'm sorry I hurt you. I've been thinking about it a lot, and I want to do better. I love you.",
    ],
    other: [
      "I owe you an apology. What I did wasn't okay, and I'm truly sorry. I hope we can move past this.",
      "I've thought about what happened, and I was wrong. I'm sorry, and I'd really like to make it up to you.",
    ],
  };

  const FLOATERS = {
    partner: ["💖", "💕", "🥺", "🌹", "💌", "💗"],
    friend: ["🤝", "🥺", "🌼", "✨", "🫶", "💛"],
    family: ["🏡", "🥺", "🌷", "💐", "🫶", "❤️"],
    other: ["🥺", "✨", "🌸", "💫", "🙏"],
  };

  const NO_TEXTS = [
    "No 😤", "Are you sure? 🥺", "Really sure?? 😢", "Think again! 🙏", "Pleeease 🥹",
    "I'll buy snacks 🍫", "Pretty please? 💕", "You're breaking my heart 💔",
    "Okay, now you're just playing 😅", "Can't catch me 😜",
  ];

  const sorryLabel = (v) =>
    v < 20 ? "A tiny bit sorry 🤏" :
    v < 45 ? "Pretty sorry 😕" :
    v < 70 ? "Really sorry 😔" :
    v < 90 ? "Very, very sorry 🥺" :
    v < 100 ? "Unbelievably sorry 😭" : "SORRY BEYOND MEASURE 😭😭😭";

  // ---------------------------------------------------------------- encoding
  // The whole apology lives in the URL hash, so nothing is stored on a server.
  const encode = (obj) => {
    const bytes = new TextEncoder().encode(JSON.stringify(obj));
    let bin = "";
    bytes.forEach((b) => (bin += String.fromCharCode(b)));
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  };
  const decode = (str) => {
    const b64 = str.replace(/-/g, "+").replace(/_/g, "/");
    const bin = atob(b64 + "===".slice((b64.length + 3) % 4));
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  };

  // ---------------------------------------------------------------- helpers
  const toast = (text) => {
    const t = $("toast");
    t.textContent = text;
    t.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.remove("show"), 2200);
  };

  const copyText = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    toast("Copied! 📋");
  };

  const setTheme = (theme) => {
    document.body.className = document.body.className.replace(/theme-\S+/g, "").trim();
    if (theme && theme !== "pink") document.body.classList.add("theme-" + theme);
  };

  let floaterTimer = null;
  const startFloaters = (emojis, rate = 700) => {
    clearInterval(floaterTimer);
    const box = $("floaters");
    floaterTimer = setInterval(() => {
      if (document.hidden || box.childElementCount > 25) return;
      const el = document.createElement("div");
      el.className = "floater";
      el.textContent = emojis[Math.floor(Math.random() * emojis.length)];
      el.style.left = Math.random() * 100 + "vw";
      el.style.fontSize = 16 + Math.random() * 22 + "px";
      el.style.animationDuration = 6 + Math.random() * 6 + "s";
      box.appendChild(el);
      el.addEventListener("animationend", () => el.remove());
    }, rate);
  };

  // ---------------------------------------------------------------- confetti
  const confetti = (() => {
    const canvas = $("confetti");
    const ctx = canvas.getContext("2d");
    let parts = [];
    let running = false;
    const colors = ["#ff4f8b", "#ffd23f", "#3bceac", "#5e9cff", "#b388ff", "#ff8c42"];
    const resize = () => {
      canvas.width = innerWidth * devicePixelRatio;
      canvas.height = innerHeight * devicePixelRatio;
      ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
    };
    addEventListener("resize", resize);
    resize();
    const tick = () => {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      parts = parts.filter((p) => p.y < innerHeight + 20 && p.life-- > 0);
      for (const p of parts) {
        p.vy += 0.12; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.rot += p.vr;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.c;
        if (p.heart) { ctx.font = p.s * 2 + "px serif"; ctx.fillText("💖", 0, 0); }
        else ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
        ctx.restore();
      }
      if (parts.length) requestAnimationFrame(tick);
      else { running = false; ctx.clearRect(0, 0, innerWidth, innerHeight); }
    };
    return (count = 180) => {
      for (let i = 0; i < count; i++) {
        const fromLeft = i % 2 === 0;
        parts.push({
          x: fromLeft ? 0 : innerWidth, y: innerHeight * 0.7,
          vx: (fromLeft ? 1 : -1) * (4 + Math.random() * 9), vy: -(8 + Math.random() * 10),
          s: 7 + Math.random() * 7, c: colors[i % colors.length],
          rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3,
          life: 400, heart: Math.random() < 0.12,
        });
      }
      if (!running) { running = true; requestAnimationFrame(tick); }
    };
  })();

  // ================================================================ CREATE
  const state = { rel: "partner", theme: "pink" };

  const pickChip = (groupId, attr, value) => {
    document.querySelectorAll(`#${groupId} .chip`).forEach((c) =>
      c.classList.toggle("active", c.dataset[attr] === value));
  };

  const collect = () => {
    const coupon = $("coupon").value === "__custom" ? $("couponCustom").value.trim() : $("coupon").value;
    const data = {
      v: 1,
      r: state.rel,
      t: $("to").value.trim(),
      f: $("from").value.trim(),
      m: $("msg").value.trim(),
      s: +$("sorry").value,
      th: state.theme,
    };
    const promises = $("promises").value.split("\n").map((s) => s.trim()).filter(Boolean).slice(0, 8);
    if (promises.length) data.p = promises;
    if (coupon) data.c = coupon;
    return data;
  };

  const buildLink = (data) => location.origin + location.pathname + "#a=" + encode(data);

  const initCreate = () => {
    $("create").classList.remove("hidden");
    pickChip("relChips", "rel", state.rel);
    pickChip("themeChips", "theme", state.theme);
    startFloaters(FLOATERS[state.rel], 1100);

    $("relChips").addEventListener("click", (e) => {
      const chip = e.target.closest(".chip");
      if (!chip) return;
      state.rel = chip.dataset.rel;
      pickChip("relChips", "rel", state.rel);
      startFloaters(FLOATERS[state.rel], 1100);
      // Pair a sensible default theme with the relationship
      const autoTheme = { partner: "pink", friend: "sky", family: "sunset", other: "night" }[state.rel];
      state.theme = autoTheme;
      pickChip("themeChips", "theme", autoTheme);
      setTheme(autoTheme);
    });

    $("themeChips").addEventListener("click", (e) => {
      const chip = e.target.closest(".chip");
      if (!chip) return;
      state.theme = chip.dataset.theme;
      pickChip("themeChips", "theme", state.theme);
      setTheme(state.theme);
    });

    let suggestIdx = -1;
    $("suggest").addEventListener("click", () => {
      const list = SUGGESTIONS[state.rel];
      suggestIdx = (suggestIdx + 1) % list.length;
      $("msg").value = list[suggestIdx];
    });

    const updateSorry = () => {
      $("sorryVal").textContent = $("sorry").value + "%";
      $("sorryLabel").textContent = sorryLabel(+$("sorry").value);
    };
    $("sorry").addEventListener("input", updateSorry);
    updateSorry();

    $("coupon").addEventListener("change", () => {
      const custom = $("coupon").value === "__custom";
      $("couponCustom").classList.toggle("hidden", !custom);
      if (custom) $("couponCustom").focus();
    });

    $("previewBtn").addEventListener("click", () => {
      if (!$("form").reportValidity()) return;
      $("create").classList.add("hidden");
      initView(collect(), true);
    });

    $("form").addEventListener("submit", (e) => {
      e.preventDefault();
      const data = collect();
      const link = buildLink(data);
      const shareText = `${data.t}, I have something to tell you 🥺💌`;
      $("link").value = link;
      $("shareWa").href = "https://wa.me/?text=" + encodeURIComponent(shareText + "\n" + link);
      $("shareTg").href = "https://t.me/share/url?url=" + encodeURIComponent(link) + "&text=" + encodeURIComponent(shareText);
      $("shareSms").href = "sms:?&body=" + encodeURIComponent(shareText + " " + link);
      $("shareMail").href = "mailto:?subject=" + encodeURIComponent("I'm sorry 🥺") + "&body=" + encodeURIComponent(shareText + "\n\n" + link);
      if (navigator.share) {
        $("shareNative").classList.remove("hidden");
        $("shareNative").onclick = () => navigator.share({ title: "I'm sorry 🥺", text: shareText, url: link }).catch(() => {});
      }
      $("shareBox").classList.remove("hidden");
      $("shareBox").scrollIntoView({ behavior: "smooth", block: "center" });
      confetti(80);
    });

    $("copyBtn").addEventListener("click", () => copyText($("link").value));
  };

  // ================================================================ VIEW
  let viewListenersBound = false;
  let currentData = null;

  const typeWriter = (el, text, done) => {
    el.textContent = "";
    el.classList.add("typing");
    let i = 0;
    let skip = false;
    const skipper = () => (skip = true);
    el.closest(".card").addEventListener("click", skipper, { once: true });
    const step = () => {
      if (skip) i = text.length;
      el.textContent = text.slice(0, i);
      if (i < text.length) {
        i++;
        const ch = text[i - 1];
        setTimeout(step, /[.!?]/.test(ch) ? 260 : /[,\n]/.test(ch) ? 140 : 28);
      } else {
        el.classList.remove("typing");
        done && done();
      }
    };
    step();
  };

  const showStep = (id) => {
    ["envelopeStep", "letterStep", "resultStep"].forEach((s) => $(s).classList.toggle("hidden", s !== id));
    scrollTo({ top: 0, behavior: "smooth" });
  };

  const resetNoButton = () => {
    const no = $("noBtn");
    no.classList.remove("runaway");
    no.style.left = no.style.top = "";
    no.textContent = NO_TEXTS[0];
    $("answerZone").appendChild(no);
    $("yesBtn").style.transform = "";
    noCount = 0;
  };

  let noCount = 0;
  const dodge = (e) => {
    e && e.preventDefault();
    const no = $("noBtn");
    const yes = $("yesBtn");
    noCount++;
    no.textContent = NO_TEXTS[Math.min(noCount, NO_TEXTS.length - 1)];
    yes.style.transform = `scale(${Math.min(1 + noCount * 0.15, 2.2)})`;

    const rect = no.getBoundingClientRect();
    if (!no.classList.contains("runaway")) {
      no.classList.add("runaway");
      no.style.left = rect.left + "px";
      no.style.top = rect.top + "px";
      document.body.appendChild(no);
      no.getBoundingClientRect(); // force layout so the move animates
    }
    const pad = 12;
    const maxX = innerWidth - rect.width - pad;
    const maxY = innerHeight - rect.height - pad;
    const yr = yes.getBoundingClientRect();
    let x, y, tries = 0;
    do {
      x = pad + Math.random() * Math.max(maxX - pad, 1);
      y = pad + Math.random() * Math.max(maxY - pad, 1);
      tries++;
    } while (
      tries < 20 &&
      x < yr.right + 20 && x + rect.width > yr.left - 20 &&
      y < yr.bottom + 20 && y + rect.height > yr.top - 20
    );
    no.style.left = x + "px";
    no.style.top = y + "px";
  };

  const showResult = (kind) => {
    const d = currentData;
    $("noBtn").classList.contains("runaway") && resetNoButton();
    showStep("resultStep");
    let reply;
    if (kind === "yes") {
      $("rEmoji").textContent = "🥳";
      $("rTitle").textContent = "Yaaay! You're the best 💖";
      $("rText").textContent = `${d.f} is going to be SO happy. Let them know you forgive them!`;
      reply = `I forgive you, ${d.f} 💖`;
      confetti(220);
      setTimeout(() => confetti(140), 700);
      startFloaters(["💖", "🎉", "🥳", "✨", "💕"], 250);
    } else {
      $("rEmoji").textContent = "🫂";
      $("rTitle").textContent = "That's okay.";
      $("rText").textContent = `Take all the time you need. ${d.f} will be waiting, and they're really sorry.`;
      reply = `Hey ${d.f}, I got your message. I need a little time, but thank you for saying sorry 🫶`;
      startFloaters(["🫂", "🌷", "☁️", "🕊️"], 1200);
    }
    $("replyWa").href = "https://wa.me/?text=" + encodeURIComponent(reply);
    $("replyCopy").onclick = () => copyText(reply);
  };

  const initView = (d, preview = false) => {
    currentData = d;
    $("view").classList.remove("hidden");
    $("previewBar").classList.toggle("hidden", !preview);
    $("makeOwn").classList.toggle("hidden", preview);
    setTheme(d.th);
    startFloaters(FLOATERS[d.r] || FLOATERS.other);
    document.title = `${d.t}, ${d.f} has something to tell you 💌`;

    $("envHint").textContent = `${d.t}, you've got a letter from ${d.f} 💌`;
    $("envelope").classList.remove("open");
    showStep("envelopeStep");
    resetNoButton();

    if (viewListenersBound) return;
    viewListenersBound = true;

    $("envelope").addEventListener("click", () => {
      const env = $("envelope");
      if (env.classList.contains("open")) return;
      env.classList.add("open");
      setTimeout(() => openLetter(currentData), 1100);
    });

    $("noBtn").addEventListener("mouseenter", dodge);
    $("noBtn").addEventListener("touchstart", dodge, { passive: false });
    $("noBtn").addEventListener("click", dodge);
    $("yesBtn").addEventListener("click", () => showResult("yes"));
    $("timeBtn").addEventListener("click", () => showResult("time"));
    $("backToEdit").addEventListener("click", () => {
      resetNoButton();
      $("view").classList.add("hidden");
      $("create").classList.remove("hidden");
      document.title = "Sooorry 🥺 — Say sorry the cute way";
      startFloaters(FLOATERS[state.rel], 1100);
    });
  };

  const openLetter = (d) => {
    showStep("letterStep");
    $("vTo").textContent = d.t;
    $("vFrom").textContent = d.f;
    $("vFrom2").textContent = d.f;
    $("vMeter").style.width = "0";
    $("vSorry").textContent = "0%";

    const sorry = Math.max(1, Math.min(100, +d.s || 80));
    $("sadFace").textContent = sorry >= 90 ? "😭" : sorry >= 50 ? "🥺" : "😔";

    $("vPromisesWrap").classList.add("hidden");
    $("vCouponWrap").classList.add("hidden");
    $("vPromises").replaceChildren();
    document.querySelector(".question").style.visibility = "hidden";

    typeWriter($("vMsg"), d.m || "I'm sorry.", () => {
      // sorry-meter count-up
      requestAnimationFrame(() => ($("vMeter").style.width = sorry + "%"));
      let n = 0;
      const counter = setInterval(() => {
        n = Math.min(sorry, n + Math.ceil(sorry / 40));
        $("vSorry").textContent = n + "%" + (n === sorry ? " · " + sorryLabel(sorry) : "");
        if (n >= sorry) clearInterval(counter);
      }, 40);

      if (Array.isArray(d.p) && d.p.length) {
        $("vPromisesWrap").classList.remove("hidden");
        d.p.forEach((p, i) => {
          const li = document.createElement("li");
          li.textContent = p;
          li.style.animationDelay = 0.3 + i * 0.25 + "s";
          $("vPromises").appendChild(li);
        });
      }
      if (d.c) {
        $("vCoupon").textContent = d.c;
        $("vCouponWrap").classList.remove("hidden");
      }
      setTimeout(() => {
        document.querySelector(".question").style.visibility = "visible";
      }, 800);
    });
  };

  // ================================================================ boot
  const boot = () => {
    const m = location.hash.match(/^#a=([A-Za-z0-9_-]+)/);
    if (m) {
      try {
        const d = decode(m[1]);
        if (!d.t || !d.f) throw new Error("incomplete");
        initView(d);
        return;
      } catch {
        toast("Hmm, this link looks broken 💔");
      }
    }
    initCreate();
  };

  addEventListener("hashchange", () => location.reload());
  boot();
})();
