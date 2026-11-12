const currencyConfig = {
  real: {
    code: "BRL",
    name: "Real Brasileiro",
    symbol: "R$",
    src: "./Assets/brasil 2.png",
    locale: "pt-BR",
    isCrypto: false,
    quickValues: [10, 50, 100, 500, 1000],
  },
  dolar: {
    code: "USD",
    name: "Dólar Americano",
    symbol: "US$",
    src: "./Assets/estados-unidos1.png",
    locale: "en-US",
    isCrypto: false,
    quickValues: [10, 50, 100, 500, 1000],
  },
  euro: {
    code: "EUR",
    name: "Euro",
    symbol: "€",
    src: "./Assets/euro.png",
    locale: "de-DE",
    isCrypto: false,
    quickValues: [10, 50, 100, 500, 1000],
  },
  libra: {
    code: "GBP",
    name: "Libra Esterlina",
    symbol: "£",
    src: "./Assets/libra.png",
    locale: "en-GB",
    isCrypto: false,
    quickValues: [10, 50, 100, 500, 1000],
  },
  bitcoin: {
    code: "BTC",
    name: "Bitcoin",
    symbol: "₿",
    src: "./Assets/bitcoin.png",
    locale: "pt-BR",
    isCrypto: true,
    quickValues: [0.001, 0.005, 0.01, 0.05, 0.1],
  },
};

const CACHE_KEY = "cambio_rates_cache_v2";
const MAX_ALLOWED_AMOUNT = 1_000_000_000;
const MAX_ALLOWED_RATE = 10_000_000_000;

const state = {
  ratesInBRL: {
    BRL: 1.0,
    USD: 5.63,
    EUR: 6.23,
    GBP: 7.45,
    BTC: 404000.0,
  },
  pctChanges: {
    USD: 0,
    EUR: 0,
    GBP: 0,
    BTC: 0,
  },
  lastUpdated: null,
  isOffline: false,
};

// Seletores
const fromSelector = document.getElementById("fromSelector");
const toSelector = document.getElementById("toSelector");
const inputField = document.getElementById("convertvalue");
const clearInputBtn = document.getElementById("clearInputBtn");
const swapButton = document.getElementById("swapButton");
const swapIcon = document.getElementById("swapIcon");
const convertButton = document.getElementById("convertButton");
const refreshRatesBtn = document.getElementById("refreshRatesBtn");
const refreshIcon = document.getElementById("refreshIcon");

const fromFlag = document.getElementById("fromFlag");
const toFlag = document.getElementById("toFlag");
const fromCodeBadge = document.getElementById("fromCodeBadge");
const toCodeBadge = document.getElementById("toCodeBadge");
const fromSymbol = document.getElementById("fromSymbol");

const resultDisplay = document.getElementById("resultDisplay");
const initialValueSub = document.getElementById("initialValueSub");
const rateSummary = document.getElementById("rateSummary");
const inverseRateSummary = document.getElementById("inverseRateSummary");
const copyResultBtn = document.getElementById("copyResultBtn");
const copyText = document.getElementById("copyText");
const copyIcon = document.getElementById("copyIcon");
const quickChipsContainer = document.getElementById("quickChipsContainer");

const statusAlert = document.getElementById("statusAlert");
const statusAlertText = document.getElementById("statusAlertText");
const updateTimestamp = document.getElementById("updateTimestamp");
const headerLiveStatus = document.getElementById("headerLiveStatus");
const lastUpdatedLabel = document.getElementById("lastUpdatedLabel");

const usdRateEl = document.getElementById("usdRate");
const usdPctEl = document.getElementById("usdPct");
const eurRateEl = document.getElementById("eurRate");
const eurPctEl = document.getElementById("eurPct");
const gbpRateEl = document.getElementById("gbpRate");
const gbpPctEl = document.getElementById("gbpPct");
const btcRateEl = document.getElementById("btcRate");
const btcPctEl = document.getElementById("btcPct");

function isValidPositiveNumber(val, maxLimit = MAX_ALLOWED_RATE) {
  const num = typeof val === "number" ? val : parseFloat(val);
  return typeof num === "number" && !isNaN(num) && isFinite(num) && num > 0 && num <= maxLimit;
}

function isValidPercentage(val) {
  const num = typeof val === "number" ? val : parseFloat(val);
  return typeof num === "number" && !isNaN(num) && isFinite(num) && num >= -100 && num <= 10000;
}

function saveCache() {
  try {
    const payload = {
      ratesInBRL: state.ratesInBRL,
      pctChanges: state.pctChanges,
      lastUpdated: state.lastUpdated,
    };
    localStorage.setItem(CACHE_KEY, JSON.stringify(payload));
  } catch (e) {
    console.warn("Falha ao salvar cache:", e);
  }
}

function loadCache() {
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    if (!cached || typeof cached !== "string") return false;

    const data = JSON.parse(cached);
    if (!data || typeof data !== "object") return false;

    if (data.ratesInBRL && typeof data.ratesInBRL === "object") {
      const validCurrencies = ["USD", "EUR", "GBP", "BTC"];
      for (const cur of validCurrencies) {
        if (isValidPositiveNumber(data.ratesInBRL[cur])) {
          state.ratesInBRL[cur] = Number(data.ratesInBRL[cur]);
        }
      }
    }

    if (data.pctChanges && typeof data.pctChanges === "object") {
      for (const [key, val] of Object.entries(data.pctChanges)) {
        if (isValidPercentage(val)) {
          state.pctChanges[key] = Number(val);
        }
      }
    }

    if (data.lastUpdated) {
      const parsedDate = new Date(data.lastUpdated);
      if (!isNaN(parsedDate.getTime())) {
        state.lastUpdated = parsedDate;
      }
    }

    return true;
  } catch (e) {
    try {
      localStorage.removeItem(CACHE_KEY);
    } catch (_) {}
  }
  return false;
}

function formatCurrency(value, currencyKey) {
  const config = currencyConfig[currencyKey];
  if (!config) return `${value}`;

  if (config.isCrypto) {
    if (value === 0) return "₿ 0,00";
    if (value < 0.0001) {
      return `₿ ${value.toFixed(8)}`;
    }
    if (value < 1) {
      return `₿ ${value.toFixed(6)}`;
    }
    return `₿ ${value.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 4 })}`;
  }

  try {
    if (value > 0 && value < 0.01) {
      return new Intl.NumberFormat(config.locale, {
        style: "currency",
        currency: config.code,
        minimumFractionDigits: 4,
        maximumFractionDigits: 6,
      }).format(value);
    }

    return new Intl.NumberFormat(config.locale, {
      style: "currency",
      currency: config.code,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  } catch (e) {
    return `${config.symbol} ${value.toFixed(2)}`;
  }
}

function formatRate(rate, toKey) {
  const toConfig = currencyConfig[toKey];
  if (toConfig.isCrypto) {
    return rate < 0.001 ? rate.toFixed(8) : rate.toFixed(6);
  }
  if (rate < 0.01) {
    return rate.toFixed(6);
  }
  return rate.toFixed(4);
}

function getExchangeRate(fromKey, toKey) {
  if (fromKey === toKey) return 1.0;

  const fromCode = currencyConfig[fromKey].code;
  const toCode = currencyConfig[toKey].code;

  const fromInBRL = state.ratesInBRL[fromCode];
  const toInBRL = state.ratesInBRL[toCode];

  if (!fromInBRL || !toInBRL) return 1.0;

  return fromInBRL / toInBRL;
}

async function fetchLiveRates() {
  if (refreshIcon) {
    refreshIcon.classList.add("rotate-180");
  }

  const endpoint = "https://economia.awesomeapi.com.br/json/last/USD-BRL,EUR-BRL,GBP-BRL,BTC-BRL";

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 7000);

    const response = await fetch(endpoint, { signal: controller.signal });
    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`Erro HTTP ${response.status}`);
    }

    const data = await response.json();
    if (!data || typeof data !== "object") {
      throw new Error("Formato inválido");
    }

    const expectedPairs = [
      { key: "USDBRL", target: "USD" },
      { key: "EURBRL", target: "EUR" },
      { key: "GBPBRL", target: "GBP" },
      { key: "BTCBRL", target: "BTC" },
    ];

    for (const pair of expectedPairs) {
      const item = data[pair.key];
      if (item && typeof item === "object") {
        if (isValidPositiveNumber(item.bid)) {
          state.ratesInBRL[pair.target] = parseFloat(item.bid);
        }
        if (isValidPercentage(item.pctChange)) {
          state.pctChanges[pair.target] = parseFloat(item.pctChange);
        }
      }
    }

    state.lastUpdated = new Date();
    state.isOffline = false;

    saveCache();
    hideOfflineAlert();
    updateTickerUI();
    updateLastUpdatedTime();
  } catch (error) {
    console.warn("Offline ou falha de rede:", error);
    state.isOffline = true;
    showOfflineAlert();
  } finally {
    if (refreshIcon) {
      setTimeout(() => refreshIcon.classList.remove("rotate-180"), 400);
    }
  }
}

function showOfflineAlert() {
  if (!statusAlert) return;
  statusAlert.classList.remove("hidden");
  if (headerLiveStatus) {
    headerLiveStatus.textContent = "Modo offline (dados em cache)";
  }
  if (updateTimestamp && state.lastUpdated) {
    updateTimestamp.textContent = `Salvo em: ${state.lastUpdated.toLocaleDateString()} às ${state.lastUpdated.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
  }
}

function hideOfflineAlert() {
  if (!statusAlert) return;
  statusAlert.classList.add("hidden");
  if (headerLiveStatus) {
    headerLiveStatus.textContent = "Cotações comerciais ao vivo";
  }
}

function updateLastUpdatedTime() {
  if (!lastUpdatedLabel || !state.lastUpdated) return;
  const timeStr = state.lastUpdated.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  lastUpdatedLabel.textContent = `Atualizado às ${timeStr}`;
}

function updateTickerBadge(element, pct) {
  if (!element) return;
  const isPositive = pct >= 0;
  const sign = isPositive ? "+" : "";
  element.textContent = `${sign}${pct.toFixed(2)}%`;

  element.className = isPositive
    ? "text-[10px] font-semibold px-1.5 py-0.5 rounded bg-sage-100 text-sage-700"
    : "text-[10px] font-semibold px-1.5 py-0.5 rounded bg-terracotta-100 text-terracotta-600";
}

function updateTickerUI() {
  if (usdRateEl) usdRateEl.textContent = formatCurrency(state.ratesInBRL.USD, "real");
  updateTickerBadge(usdPctEl, state.pctChanges.USD);

  if (eurRateEl) eurRateEl.textContent = formatCurrency(state.ratesInBRL.EUR, "real");
  updateTickerBadge(eurPctEl, state.pctChanges.EUR);

  if (gbpRateEl) gbpRateEl.textContent = formatCurrency(state.ratesInBRL.GBP, "real");
  updateTickerBadge(gbpPctEl, state.pctChanges.GBP);

  if (btcRateEl) btcRateEl.textContent = formatCurrency(state.ratesInBRL.BTC, "real");
  updateTickerBadge(btcPctEl, state.pctChanges.BTC);
}

function renderQuickChips() {
  if (!quickChipsContainer) return;
  quickChipsContainer.innerHTML = "";

  const fromKey = fromSelector.value;
  const config = currencyConfig[fromKey];
  if (!config) return;

  config.quickValues.forEach((val) => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className =
      "px-2.5 py-1 rounded-lg bg-white hover:bg-sage-100/70 border border-cream-200 hover:border-sage-300 text-xs text-charcoal-800 transition-all active:scale-95";
    chip.textContent = config.isCrypto ? `${val} ${config.code}` : `${config.symbol} ${val}`;
    chip.addEventListener("click", () => {
      inputField.value = val;
      handleConversion();
    });
    quickChipsContainer.appendChild(chip);
  });
}

function handleConversion() {
  const fromKey = fromSelector.value;
  const toKey = toSelector.value;

  const fromConfig = currencyConfig[fromKey];
  const toConfig = currencyConfig[toKey];

  if (!fromConfig || !toConfig) return;

  if (fromFlag) fromFlag.src = fromConfig.src;
  if (toFlag) toFlag.src = toConfig.src;
  if (fromCodeBadge) fromCodeBadge.textContent = fromConfig.code;
  if (toCodeBadge) toCodeBadge.textContent = toConfig.code;
  if (fromSymbol) fromSymbol.textContent = fromConfig.symbol;

  const rawValue = inputField.value.trim().replace(",", ".");
  let amount = parseFloat(rawValue);

  const rate = getExchangeRate(fromKey, toKey);
  const inverseRate = rate !== 0 ? 1 / rate : 0;

  if (rateSummary) {
    rateSummary.textContent = `1 ${fromConfig.code} = ${formatRate(rate, toKey)} ${toConfig.code}`;
  }
  if (inverseRateSummary) {
    inverseRateSummary.textContent = `1 ${toConfig.code} = ${formatRate(inverseRate, fromKey)} ${fromConfig.code}`;
  }

  if (isNaN(amount) || !isFinite(amount) || amount <= 0) {
    resultDisplay.textContent = formatCurrency(0, toKey);
    initialValueSub.textContent = `0 ${fromConfig.code} =`;
    return;
  }

  if (amount > MAX_ALLOWED_AMOUNT) {
    amount = MAX_ALLOWED_AMOUNT;
    inputField.value = MAX_ALLOWED_AMOUNT;
  }

  const convertedValue = amount * rate;

  resultDisplay.textContent = formatCurrency(convertedValue, toKey);
  initialValueSub.textContent = `${formatCurrency(amount, fromKey)} =`;
}

let isRotated = false;
function handleSwap() {
  isRotated = !isRotated;
  if (swapIcon) {
    swapIcon.style.transform = isRotated ? "rotate(180deg)" : "rotate(0deg)";
  }

  const currentFrom = fromSelector.value;
  const currentTo = toSelector.value;

  fromSelector.value = currentTo;
  toSelector.value = currentFrom;

  renderQuickChips();
  handleConversion();
}

async function handleCopyResult() {
  const textToCopy = resultDisplay.textContent.trim();
  if (!textToCopy || textToCopy === "Carregando...") return;

  try {
    await navigator.clipboard.writeText(textToCopy);
    if (copyText) copyText.textContent = "Copiado!";
    if (copyResultBtn) {
      copyResultBtn.classList.add("bg-sage-100", "border-sage-400", "text-sage-800");
    }
    setTimeout(() => {
      if (copyText) copyText.textContent = "Copiar";
      if (copyResultBtn) {
        copyResultBtn.classList.remove("bg-sage-100", "border-sage-400", "text-sage-800");
      }
    }, 2000);
  } catch (err) {
    console.warn("Falha ao copiar:", err);
  }
}

function debounce(func, wait = 150) {
  let timeout;
  return function (...args) {
    clearTimeout(timeout);
    timeout = setTimeout(() => func.apply(this, args), wait);
  };
}

document.addEventListener("DOMContentLoaded", async () => {
  loadCache();
  updateTickerUI();
  renderQuickChips();
  handleConversion();

  await fetchLiveRates();
  handleConversion();

  setInterval(async () => {
    await fetchLiveRates();
    handleConversion();
  }, 60000);
});

const debouncedConversion = debounce(handleConversion, 120);
inputField.addEventListener("input", debouncedConversion);

fromSelector.addEventListener("change", () => {
  renderQuickChips();
  handleConversion();
});

toSelector.addEventListener("change", () => {
  handleConversion();
});

convertButton.addEventListener("click", handleConversion);
swapButton.addEventListener("click", handleSwap);

if (clearInputBtn) {
  clearInputBtn.addEventListener("click", () => {
    inputField.value = "";
    inputField.focus();
    handleConversion();
  });
}

if (copyResultBtn) {
  copyResultBtn.addEventListener("click", handleCopyResult);
}

if (refreshRatesBtn) {
  refreshRatesBtn.addEventListener("click", async () => {
    await fetchLiveRates();
    handleConversion();
  });
}
