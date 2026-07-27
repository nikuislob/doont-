(() => {
  const state = {
    operator: null,
    plan: null,
    price: null,
  };

  const operatorButtons = [...document.querySelectorAll(".operator-option")];
  const planButtons = [...document.querySelectorAll(".plan-option")];
  const summary = document.getElementById("selection-summary");
  const payBtn = document.getElementById("pay-btn");
  const form = document.getElementById("recharge-form");
  const mobileInput = document.getElementById("mobile");
  const formHint = document.getElementById("form-hint");
  const toast = document.getElementById("toast");
  const topbar = document.querySelector(".topbar");

  const operatorLabels = {
    jio: "Jio",
    airtel: "Airtel",
    bsnl: "BSNL",
    vodafone: "Vodafone",
  };

  function updateSummary() {
    if (!state.operator && !state.plan) {
      summary.textContent = "Select a network and plan to continue.";
    } else if (state.operator && !state.plan) {
      summary.textContent = `${operatorLabels[state.operator]} selected — now choose a plan.`;
    } else if (!state.operator && state.plan) {
      summary.textContent = `${state.plan}-month plan (₹${state.price}) — now choose a network.`;
    } else {
      summary.textContent = `${operatorLabels[state.operator]} · ${state.plan} months · ₹${state.price}`;
    }
    payBtn.disabled = !(state.operator && state.plan);
  }

  function selectInGroup(buttons, selected) {
    buttons.forEach((btn) => {
      const active = btn === selected;
      btn.setAttribute("aria-checked", String(active));
    });
  }

  operatorButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.operator = btn.dataset.operator;
      selectInGroup(operatorButtons, btn);
      updateSummary();
      document.getElementById("plans")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  planButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.plan = btn.dataset.plan;
      state.price = btn.dataset.price;
      selectInGroup(planButtons, btn);
      updateSummary();
      document.getElementById("recharge")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  mobileInput.addEventListener("input", () => {
    mobileInput.value = mobileInput.value.replace(/\D/g, "").slice(0, 10);
    formHint.hidden = true;
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    formHint.hidden = true;

    if (!state.operator || !state.plan) {
      formHint.textContent = "Please select a network and a plan.";
      formHint.hidden = false;
      return;
    }

    const number = mobileInput.value.trim();
    if (!/^[6-9]\d{9}$/.test(number)) {
      formHint.textContent = "Enter a valid 10-digit Indian mobile number.";
      formHint.hidden = false;
      mobileInput.focus();
      return;
    }

    showToast(
      `Recharge of ₹${state.price} for ${operatorLabels[state.operator]} (${number}) is ready.`
    );
  });

  let toastTimer;
  function showToast(message) {
    toast.hidden = false;
    toast.textContent = message;
    requestAnimationFrame(() => toast.classList.add("show"));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove("show");
      setTimeout(() => {
        toast.hidden = true;
      }, 350);
    }, 3200);
  }

  window.addEventListener(
    "scroll",
    () => {
      topbar.classList.toggle("scrolled", window.scrollY > 12);
    },
    { passive: true }
  );

  updateSummary();
})();
