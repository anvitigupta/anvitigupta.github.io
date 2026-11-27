(function(){
  "use strict";
  var cfg = window.SITE_CONFIG || {};

  var tog = document.querySelector(".menu-toggle"), nav = document.getElementById("site-nav");
  if (tog && nav) tog.addEventListener("click", function(){
    var open = nav.classList.toggle("open"); tog.setAttribute("aria-expanded", open);
  });

  var slides = document.querySelectorAll(".slide"), dots = document.querySelectorAll(".hero-dots button"), cur = 0, timer;
  function show(i){
    slides.forEach(function(s,k){ s.classList.toggle("active", k===i); s.setAttribute("aria-hidden", k!==i); });
    dots.forEach(function(d,k){ d.setAttribute("aria-selected", k===i); });
    cur = i;
  }
  if (slides.length > 1){
    dots.forEach(function(d,k){ d.addEventListener("click", function(){ show(k); clearInterval(timer); }); });
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      timer = setInterval(function(){ show((cur+1)%slides.length); }, 6000);
  }

  var ts = document.querySelectorAll(".testi"), ti = 0;
  function showT(i){ ts.forEach(function(t,k){ t.classList.toggle("active", k===i); }); ti = i; }
  var prev = document.querySelector(".testi-prev"), next = document.querySelector(".testi-next");
  if (prev) prev.addEventListener("click", function(){ showT((ti-1+ts.length)%ts.length); });
  if (next) next.addEventListener("click", function(){ showT((ti+1)%ts.length); });

  var lb = document.querySelector(".lightbox");
  if (lb){
    var lbImg = lb.querySelector("img");
    document.querySelectorAll(".gallery a").forEach(function(a){
      a.addEventListener("click", function(e){ e.preventDefault(); lbImg.src = a.href; lbImg.alt = a.querySelector("img").alt; lb.classList.add("open"); });
    });
    lb.addEventListener("click", function(e){ if (e.target !== lbImg) lb.classList.remove("open"); });
  }

  var top = document.querySelector(".to-top");
  if (top){
    window.addEventListener("scroll", function(){ top.classList.toggle("show", window.scrollY > 600); }, {passive:true});
    top.addEventListener("click", function(){ window.scrollTo({top:0}); });
  }

  var modal = document.getElementById("appointment-modal");
  function openM(e){ if(e) e.preventDefault(); modal.classList.add("open"); var f = modal.querySelector("input"); if (f) f.focus(); }
  function closeM(){ modal.classList.remove("open"); }
  if (modal){
    document.querySelectorAll("[data-appointment]").forEach(function(b){ b.addEventListener("click", openM); });
    modal.querySelector(".modal-close").addEventListener("click", closeM);
    modal.addEventListener("click", function(e){ if (e.target === modal) closeM(); });
  }
  document.addEventListener("keydown", function(e){ if (e.key === "Escape") { if (modal) closeM(); if (lb) lb.classList.remove("open"); } });

  document.querySelectorAll("form.appointment-form").forEach(function(form){
    form.addEventListener("submit", function(e){
      e.preventDefault();
      var status = form.querySelector(".form-status");
      var d = { name: form.name.value.trim(), phone: form.phone.value.trim(),
                service: form.service.value, date: form.date.value, message: form.message.value.trim() };
      if (!d.name || !/^[0-9+\s-]{10,15}$/.test(d.phone)){
        status.textContent = "Please enter your name and a valid 10-digit phone number."; return;
      }
      var lines = ["Hello Dr. Anviti Gupta's Clinic, I would like to book an appointment.",
        "Name: " + d.name, "Phone: " + d.phone];
      if (d.service) lines.push("Treatment: " + d.service);
      if (d.date) lines.push("Preferred date: " + d.date);
      if (d.message) lines.push("Message: " + d.message);
      var waUrl = "https://wa.me/" + cfg.WHATSAPP_NUMBER + "?text=" + encodeURIComponent(lines.join("\n"));

      if (cfg.GOOGLE_FORM_ID){
        var body = new URLSearchParams(), F = cfg.GOOGLE_FORM_FIELDS || {};
        Object.keys(F).forEach(function(k){ if (d[k]) body.append(F[k], d[k]); });
        status.textContent = "Sending…";
        fetch("https://docs.google.com/forms/d/e/" + cfg.GOOGLE_FORM_ID + "/formResponse", {method:"POST", mode:"no-cors", body: body})
          .then(function(){
            form.reset();
            status.innerHTML = "Thank you! Your appointment request has been received. We will call you shortly. " +
              '<a href="' + waUrl + '" target="_blank" rel="noopener">Also send on WhatsApp</a>';
            if (window.dataLayer) window.dataLayer.push({event:"appointment_submit"});
          })
          .catch(function(){ window.open(waUrl, "_blank", "noopener"); });
      } else {
        window.open(waUrl, "_blank", "noopener");
        status.textContent = "Opening WhatsApp to send your appointment request…";
        if (window.dataLayer) window.dataLayer.push({event:"appointment_whatsapp"});
      }
    });
  });

  document.querySelectorAll("[data-year]").forEach(function(y){ y.textContent = new Date().getFullYear(); });
})();
