/* ==============================================================
   Cookie-Consent-Banner (Wartungsprotokoll)
   ------------------------------------------------------------
   Self-contained, keine externen Abhängigkeiten. Wird auf allen
   Seiten eingebunden (index.html, impressum.html, datenschutz.html).

   Funktionsweise:
   - Speichert die Entscheidung des Nutzers ausschließlich lokal
     (localStorage) auf seinem eigenen Gerät. Es findet keine
     Übertragung an einen Server statt.
   - Aktuell existiert nur die Kategorie "necessary" (technisch
     notwendig, z.B. Speicherung der Consent-Entscheidung selbst).
     Diese ist immer aktiv und kann nicht abgewählt werden.
   - Erst NACH Zustimmung darf Code für weitere Kategorien
     ausgeführt werden (window.CookieConsent.has('marketing')).

   Erweiterung um weitere Kategorien (z.B. Google Ads/Analytics):
   1. Eintrag in CATEGORIES unten aktivieren/ergänzen (auskommentiertes
      Beispiel vorhanden).
   2. Jeden Tracking-/Ads-Ladecode hinter eine Prüfung stellen:
        if (window.CookieConsent.has('marketing')) { ...Skript laden... }
   3. datenschutz.html um einen Abschnitt zu diesem Dienst ergänzen.
   ============================================================== */
(function () {
	"use strict";

	var STORAGE_KEY = "wartungsprotokoll_cookie_consent_v1";

	var CATEGORIES = [
		{
			id: "necessary",
			label: "Technisch notwendig",
			required: true,
			description: "Für den Betrieb der Seite erforderlich (z.B. Speicherung dieser Consent-Entscheidung). Kein Tracking, keine Datenübertragung an einen Server."
		}
		// Beispiel für eine künftige, optionale Kategorie:
		// {
		//   id: "marketing",
		//   label: "Werbung (z.B. Google Ads)",
		//   required: false,
		//   description: "Wird erst aktiv, sobald ein entsprechender Dienst eingebunden ist."
		// }
	];

	// Der Banner hängt direkt am <body> mit Inline-Styles, daher greift
	// die @media print-Regel der jeweiligen Seite nicht - eigene Regel nötig,
	// damit der Banner nie mitgedruckt wird.
	var printStyle = document.createElement("style");
	printStyle.textContent = "@media print{ #cookie-consent-banner{ display:none !important; } }";
	document.head.appendChild(printStyle);

	function loadConsent() {
		try {
			var raw = localStorage.getItem(STORAGE_KEY);
			return raw ? JSON.parse(raw) : null;
		} catch (e) {
			return null;
		}
	}

	function saveConsent(selectedCategoryIds) {
		var record = { categories: {}, timestamp: new Date().toISOString() };
		CATEGORIES.forEach(function (c) {
			record.categories[c.id] = c.required ? true : selectedCategoryIds.indexOf(c.id) !== -1;
		});
		try {
			localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
		} catch (e) {
			/* localStorage nicht verfügbar (z.B. Privatmodus) - Banner erscheint dann erneut */
		}
		return record;
	}

	window.CookieConsent = {
		get: function () {
			return loadConsent();
		},
		has: function (categoryId) {
			var c = loadConsent();
			return !!(c && c.categories && c.categories[categoryId]);
		},
		openSettings: function () {
			renderBanner(true);
		}
	};

	function hideBanner() {
		var el = document.getElementById("cookie-consent-banner");
		if (el) el.remove();
	}

	function renderBanner(forceShow) {
		if (!forceShow && loadConsent()) return;
		hideBanner();

		var optionalCategories = CATEGORIES.filter(function (c) { return !c.required; });

		var wrap = document.createElement("div");
		wrap.id = "cookie-consent-banner";
		wrap.setAttribute("role", "dialog");
		wrap.setAttribute("aria-label", "Cookie-Einstellungen");
		wrap.style.cssText = "position:fixed;left:0;right:0;bottom:0;z-index:9999;" +
			"background:#1c2230;color:#f6f7f5;padding:16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;" +
			"box-shadow:0 -4px 20px rgba(0,0,0,.25);";

		var inner = document.createElement("div");
		inner.style.cssText = "max-width:820px;margin:0 auto;display:flex;gap:16px;flex-wrap:wrap;align-items:center;justify-content:space-between;";

		var text = document.createElement("div");
		text.style.cssText = "flex:1;min-width:240px;font-size:13px;line-height:1.5;";
		text.innerHTML = "<strong>Cookie-Einstellungen.</strong> Diese Seite verwendet aktuell ausschließlich technisch notwendige Speicherung (lokal in deinem Browser, keine Datenübertragung an einen Server, kein Tracking). " +
			(optionalCategories.length
				? "Optionale Kategorien kannst du unten separat zustimmen."
				: "Sobald optionale Dienste (z.B. Werbung) hinzukommen, wirst du hier erneut um Zustimmung gebeten.");

		var optionsWrap = document.createElement("div");
		if (optionalCategories.length) {
			optionalCategories.forEach(function (c) {
				var row = document.createElement("label");
				row.style.cssText = "display:flex;align-items:center;gap:6px;font-size:12.5px;margin-top:8px;";
				var cb = document.createElement("input");
				cb.type = "checkbox";
				cb.dataset.categoryId = c.id;
				row.appendChild(cb);
				row.appendChild(document.createTextNode(c.label));
				optionsWrap.appendChild(row);
			});
			text.appendChild(optionsWrap);
		}

		var actions = document.createElement("div");
		actions.style.cssText = "display:flex;gap:8px;flex-wrap:wrap;flex-shrink:0;";

		function makeButton(label, primary) {
			var b = document.createElement("button");
			b.type = "button";
			b.textContent = label;
			b.style.cssText = "font-family:inherit;font-size:13px;cursor:pointer;border-radius:7px;padding:9px 14px;border:1px solid " +
				(primary ? "#0f6e63;background:#0f6e63;color:#fff;" : "#4a5266;background:transparent;color:#f6f7f5;");
			return b;
		}

		var btnNecessaryOnly = makeButton("Nur technisch notwendige", false);
		btnNecessaryOnly.onclick = function () {
			saveConsent([]);
			hideBanner();
		};

		actions.appendChild(btnNecessaryOnly);

		if (optionalCategories.length) {
			var btnAcceptSelected = makeButton("Auswahl akzeptieren", true);
			btnAcceptSelected.onclick = function () {
				var selected = [];
				optionsWrap.querySelectorAll("input[type=checkbox]").forEach(function (cb) {
					if (cb.checked) selected.push(cb.dataset.categoryId);
				});
				saveConsent(selected);
				hideBanner();
			};
			actions.appendChild(btnAcceptSelected);

			var btnAcceptAll = makeButton("Alle akzeptieren", true);
			btnAcceptAll.onclick = function () {
				saveConsent(optionalCategories.map(function (c) { return c.id; }));
				hideBanner();
			};
			actions.appendChild(btnAcceptAll);
		} else {
			var btnOk = makeButton("Verstanden", true);
			btnOk.onclick = function () {
				saveConsent([]);
				hideBanner();
			};
			actions.appendChild(btnOk);
		}

		inner.appendChild(text);
		inner.appendChild(actions);
		wrap.appendChild(inner);
		document.body.appendChild(wrap);
	}

	if (document.readyState === "loading") {
		document.addEventListener("DOMContentLoaded", function () { renderBanner(false); });
	} else {
		renderBanner(false);
	}
})();
