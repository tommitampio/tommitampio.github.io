// "Lisää aloitusnäytölle" -nappi Arkineuvojalle ja TV-oppaalle.
// Sivulla pitää olla <div id="asenna" data-sovellus="arkineuvoja"></div>.
// Android/Chrome: nappi avaa asennusikkunan. iPhone/iPad: nappi näyttää ohjeen.
(function () {
  var laatikko = document.getElementById("asenna");
  if (!laatikko) return;
  var sovellus = laatikko.getAttribute("data-sovellus");

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("kotinappi-sw.js", { scope: "./" + sovellus }).catch(function () {});
  }

  var asennettu = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
  if (asennettu) return;

  var kieli = "fi";
  try { kieli = String(localStorage.getItem("kieli") || document.documentElement.lang || "fi").slice(0, 2); } catch (e) {}
  var T = {
    fi: ["Lisää aloitusnäytölle", "Saat oman kuvakkeen puhelimen aloitusnäytölle, ja sivu avautuu kuin sovellus.",
         "iPhonessa: napauta Safarin alareunan Jaa-painiketta (neliö ja nuoli ylös) ja valitse ”Lisää Koti-valikkoon”.",
         "Avaa selaimen valikko (⋮) ja valitse ”Lisää aloitusnäytölle” tai ”Asenna sovellus”."],
    sv: ["Lägg till på hemskärmen", "Du får en egen ikon på telefonens hemskärm, och sidan öppnas som en app.",
         "På iPhone: tryck på Dela-knappen längst ner i Safari (fyrkant med pil uppåt) och välj ”Lägg till på hemskärmen”.",
         "Öppna webbläsarens meny (⋮) och välj ”Lägg till på startskärmen” eller ”Installera app”."],
    en: ["Add to home screen", "Get your own icon on your phone's home screen, and the page opens like an app.",
         "On iPhone: tap Safari's Share button at the bottom (square with an up arrow) and choose \"Add to Home Screen\".",
         "Open the browser menu (⋮) and choose \"Add to Home screen\" or \"Install app\"."]
  };
  var t = T[kieli] || T.fi;
  var ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var kehote = null;

  laatikko.className = "asenna";
  laatikko.setAttribute("data-noi18n", "");
  var nappi = document.createElement("button");
  nappi.type = "button";
  nappi.textContent = "＋ " + t[0];
  var selitys = document.createElement("p");
  selitys.textContent = t[1];
  var ohje = document.createElement("p");
  ohje.className = "asenna-ohje";
  ohje.hidden = true;
  ohje.setAttribute("role", "status");
  laatikko.appendChild(nappi);
  laatikko.appendChild(selitys);
  laatikko.appendChild(ohje);

  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); kehote = e; });
  window.addEventListener("appinstalled", function () { laatikko.hidden = true; });

  nappi.addEventListener("click", function () {
    if (kehote) {
      kehote.prompt();
      kehote.userChoice.then(function (v) { if (v && v.outcome === "accepted") laatikko.hidden = true; });
      kehote = null;
      return;
    }
    ohje.textContent = ios ? t[2] : t[3];
    ohje.hidden = false;
  });
})();
