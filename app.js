// YOUR SUPABASE CREDENTIALS
const SUPABASE_URL = "https://xdsbyrxgknipixxmubrq.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_7ddq6wkLXVvsfcHwpnFlyw_2zjhaU7k";

const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
const UNIT_OPTIONS = ["pcs", "kg", "g", "L", "ml", "pack", "box", "dozen", "bag"];

const authSection = document.getElementById("authSection");
const dashboard = document.getElementById("dashboard");
const authTabsWrap = document.getElementById("authTabsWrap");
const loginTabBtn = document.getElementById("loginTabBtn");
const registerTabBtn = document.getElementById("registerTabBtn");
const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");
const otpForm = document.getElementById("otpForm");
const otpCodeInput = document.getElementById("otpCodeInput");
const otpSentHint = document.getElementById("otpSentHint");
const verifyOtpBtn = document.getElementById("verifyOtpBtn");
const resendOtpBtn = document.getElementById("resendOtpBtn");
const backToRegisterBtn = document.getElementById("backToRegisterBtn");
const regPasswordInput = document.getElementById("regPassword");
const loginSubmitBtn = document.getElementById("loginSubmitBtn");
const regSubmitBtn = document.getElementById("regSubmitBtn");
const authMessage = document.getElementById("authMessage");
const logoutBtn = document.getElementById("logoutBtn");
const printReportBtn = document.getElementById("printReportBtn");
const summaryPrintBtn = document.getElementById("summaryPrintBtn");
const exportCsvBtn = document.getElementById("exportCsvBtn");
const syncStatusEl = document.getElementById("syncStatus");

const shopAvatar = document.getElementById("shopAvatar");
const shopTitle = document.getElementById("shopTitle");
const ownerSubtitle = document.getElementById("ownerSubtitle");
const buyingTableBody = document.getElementById("buyingTableBody");
const sellingTableBody = document.getElementById("sellingTableBody");
const summaryTableBody = document.getElementById("summaryTableBody");
const summaryTableFoot = document.getElementById("summaryTableFoot");
const addBuyRowBtn = document.getElementById("addBuyRowBtn");
const goToSellingBtn = document.getElementById("goToSellingBtn");
const goToSummaryBtn = document.getElementById("goToSummaryBtn");
const markAllSoldBtn = document.getElementById("markAllSoldBtn");

const totalBuyingDisplay = document.getElementById("totalBuyingDisplay");
const totalSellingDisplay = document.getElementById("totalSellingDisplay");
const totalDiscountDisplay = document.getElementById("totalDiscountDisplay");
const unsoldValueDisplay = document.getElementById("unsoldValueDisplay");
const netPnLDisplay = document.getElementById("netPnLDisplay");

const navBuyCount = document.getElementById("navBuyCount");
const navSoldCount = document.getElementById("navSoldCount");
const navPnlBadge = document.getElementById("navPnlBadge");

const barCostText = document.getElementById("barCostText");
const barCostFill = document.getElementById("barCostFill");
const barRevText = document.getElementById("barRevText");
const barRevFill = document.getElementById("barRevFill");
const barDiscText = document.getElementById("barDiscText");
const barDiscFill = document.getElementById("barDiscFill");
const productSummaryList = document.getElementById("productSummaryList");
const toastEl = document.getElementById("toast");

// Admin DOM Elements
const adminRoleBadge = document.getElementById("adminRoleBadge");
const adminNavCard = document.getElementById("adminNavCard");
const navAdminShopCount = document.getElementById("navAdminShopCount");
const adminControlBanner = document.getElementById("adminControlBanner");
const adminManagingText = document.getElementById("adminManagingText");
const backToAdminListBtn = document.getElementById("backToAdminListBtn");
const returnOwnShopBtn = document.getElementById("returnOwnShopBtn");

const adminTotalShops = document.getElementById("adminTotalShops");
const adminTotalBuy = document.getElementById("adminTotalBuy");
const adminTotalRev = document.getElementById("adminTotalRev");
const adminTotalPnL = document.getElementById("adminTotalPnL");
const adminSearchInput = document.getElementById("adminSearchInput");
const adminRefreshBtn = document.getElementById("adminRefreshBtn");
const adminExportCsvBtn = document.getElementById("adminExportCsvBtn");
const adminShopsTableBody = document.getElementById("adminShopsTableBody");

const adminEditProfileCard = document.getElementById("adminEditProfileCard");
const adminEditEmailHint = document.getElementById("adminEditEmailHint");
const adminEditProfileForm = document.getElementById("adminEditProfileForm");
const editShopNameInput = document.getElementById("editShopNameInput");
const editOwnerNameInput = document.getElementById("editOwnerNameInput");
const editRoleSelect = document.getElementById("editRoleSelect");
const closeAdminEditBtn = document.getElementById("closeAdminEditBtn");
const adminDeleteShopBtn = document.getElementById("adminDeleteShopBtn");

let currentUser = null;
let activeShopUserId = null;
let isAdminUser = false;
let adminDirectoryData = [];
let editingTargetShop = null;
let pendingSignupData = null;
let toastTimer = null;
let syncTimer = null;
let shopState = {
  buying: [],
  selling: []
};

function setSyncBadge(state) {
  if (!syncStatusEl) return;
  if (state === "saving") {
    syncStatusEl.className = "badge badge-stock";
    syncStatusEl.innerHTML = "&#8635; Saving to Cloud...";
  } else if (state === "error") {
    syncStatusEl.className = "badge badge-loss";
    syncStatusEl.innerHTML = "&#9888; Sync Error";
  } else {
    syncStatusEl.className = "badge badge-profit";
    syncStatusEl.innerHTML = "&#9729; Synced with Supabase";
  }
}

function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.remove("show");
  }, 2400);
}

function switchTab(tabName) {
  document.querySelectorAll(".nav-card").forEach((card) => {
    card.classList.toggle("active", card.dataset.tab === tabName);
  });
  document.querySelectorAll(".tab-panel").forEach((panel) => {
    panel.classList.toggle("active", panel.id === `panel-${tabName}`);
  });
  if (tabName === "selling") {
    renderSellingTable();
  } else if (tabName === "admin" && isAdminUser) {
    loadAdminDirectory();
  }
  updateSummaryOnly();
}

document.querySelectorAll(".nav-card").forEach((card) => {
  card.addEventListener("click", () => switchTab(card.dataset.tab));
});

goToSellingBtn.addEventListener("click", () => switchTab("selling"));
goToSummaryBtn.addEventListener("click", () => switchTab("summary"));
printReportBtn.addEventListener("click", () => window.print());
summaryPrintBtn.addEventListener("click", () => window.print());

function showAuthMessage(text, type = "error") {
  authMessage.textContent = text;
  authMessage.className = `msg ${type}`;
}

function clearAuthMessage() {
  authMessage.textContent = "";
  authMessage.className = "msg";
}

// Switch Login / Register tabs
loginTabBtn.addEventListener("click", () => {
  loginTabBtn.classList.add("active");
  registerTabBtn.classList.remove("active");
  loginForm.style.display = "block";
  registerForm.style.display = "none";
  if (otpForm) otpForm.style.display = "none";
  clearAuthMessage();
});

registerTabBtn.addEventListener("click", () => {
  registerTabBtn.classList.add("active");
  loginTabBtn.classList.remove("active");
  registerForm.style.display = "block";
  loginForm.style.display = "none";
  if (otpForm) otpForm.style.display = "none";
  clearAuthMessage();
});

// Strong password checker & live UI checklist
function checkStrongPassword(pw) {
  const rules = {
    len: pw.length >= 8,
    upper: /[A-Z]/.test(pw),
    lower: /[a-z]/.test(pw),
    num: /[0-9]/.test(pw),
    sym: /[^A-Za-z0-9]/.test(pw)
  };
  return {
    ...rules,
    valid: rules.len && rules.upper && rules.lower && rules.num && rules.sym
  };
}

if (regPasswordInput) {
  regPasswordInput.addEventListener("input", () => {
    const r = checkStrongPassword(regPasswordInput.value);
    const updateRule = (id, ok, label) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.textContent = `${ok ? "✔" : "○"} ${label}`;
      el.style.color = ok ? "#16a34a" : "#64748b";
    };
    updateRule("pwLen", r.len, "At least 8 characters");
    updateRule("pwUpper", r.upper, "One uppercase letter (A–Z)");
    updateRule("pwLower", r.lower, "One lowercase letter (a–z)");
    updateRule("pwNum", r.num, "One number (0–9)");
    updateRule("pwSym", r.sym, "One special character (!@#$%^&*)");
  });
}

// Step A: Register Shop Owner & Send Email OTP
registerForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  clearAuthMessage();

  const shopName = document.getElementById("regShopName").value.trim();
  const ownerName = document.getElementById("regOwnerName").value.trim();
  const email = document.getElementById("regEmail").value.trim().toLowerCase();
  const password = regPasswordInput.value;

  const pwCheck = checkStrongPassword(password);
  if (!pwCheck.valid) {
    showAuthMessage("Please use a strong password with 8+ chars, uppercase, lowercase, number, and symbol.");
    return;
  }

  regSubmitBtn.disabled = true;
  regSubmitBtn.textContent = "Sending OTP...";

  const { data, error } = await supabaseClient.auth.signUp({
    email,
    password,
    options: {
      data: {
        shop_name: shopName,
        owner_name: ownerName
      }
    }
  });

  regSubmitBtn.disabled = false;
  regSubmitBtn.innerHTML = "Send Verification OTP &rarr;";

  if (error) {
    showAuthMessage(error.message);
    return;
  }

  if (data.user && !data.session) {
    pendingSignupData = { email, shopName, ownerName };
    registerForm.style.display = "none";
    authTabsWrap.style.display = "none";
    otpForm.style.display = "block";
    otpSentHint.textContent = `Enter the 8-digit OTP sent to ${email}`;
    otpCodeInput.value = "";
    otpCodeInput.focus();
    showAuthMessage("OTP sent! Check your inbox (and spam folder).", "success");
    return;
  }

  if (data.user && data.session) {
    await setupNewShopRecords(data.user, shopName, ownerName, email);
    await openDashboard(data.user);
  }
});

// Step B: Verify Email OTP
otpForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  clearAuthMessage();

  if (!pendingSignupData) return;
  const token = otpCodeInput.value.trim();

  verifyOtpBtn.disabled = true;
  verifyOtpBtn.textContent = "Verifying OTP...";

  const { data, error } = await supabaseClient.auth.verifyOtp({
    email: pendingSignupData.email,
    token,
    type: "signup"
  });

  verifyOtpBtn.disabled = false;
  verifyOtpBtn.innerHTML = "Verify Email &amp; Open Shop &rarr;";

  if (error) {
    showAuthMessage(error.message);
    return;
  }

  if (data.user) {
    await setupNewShopRecords(
      data.user,
      pendingSignupData.shopName,
      pendingSignupData.ownerName,
      pendingSignupData.email
    );
    otpForm.style.display = "none";
    authTabsWrap.style.display = "flex";
    registerForm.reset();
    pendingSignupData = null;
    await openDashboard(data.user);
  }
});

resendOtpBtn.addEventListener("click", async () => {
  if (!pendingSignupData) return;
  clearAuthMessage();
  resendOtpBtn.disabled = true;
  const { error } = await supabaseClient.auth.resend({
    type: "signup",
    email: pendingSignupData.email
  });
  resendOtpBtn.disabled = false;
  if (error) {
    showAuthMessage(error.message);
  } else {
    showAuthMessage("A new OTP has been sent to your email.", "success");
  }
});

backToRegisterBtn.addEventListener("click", () => {
  otpForm.style.display = "none";
  authTabsWrap.style.display = "flex";
  registerForm.style.display = "block";
  clearAuthMessage();
});

async function setupNewShopRecords(user, shopName, ownerName, email) {
  await supabaseClient.from("shop_profiles").upsert({
    user_id: user.id,
    shop_name: shopName,
    owner_name: ownerName,
    email
  });

  const firstId = crypto.randomUUID();
  await supabaseClient.from("shop_products").insert({
    id: firstId,
    user_id: user.id,
    particular: "",
    qty: 1,
    unit: "kg",
    buy_price: 0,
    sell_price: 0,
    sold_qty: 0,
    disc_qty: 0,
    disc_price: 0,
    sort_order: 0
  });
}

// Login Shop Owner via Supabase Auth
loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  clearAuthMessage();

  const email = document.getElementById("loginEmail").value.trim().toLowerCase();
  const password = document.getElementById("loginPassword").value;

  loginSubmitBtn.disabled = true;
  loginSubmitBtn.textContent = "Signing In...";

  const { data, error } = await supabaseClient.auth.signInWithPassword({
    email,
    password
  });

  loginSubmitBtn.disabled = false;
  loginSubmitBtn.innerHTML = "Open Shop Dashboard &rarr;";

  if (error) {
    showAuthMessage(error.message);
    return;
  }

  if (data.user) {
    await openDashboard(data.user);
  }
});

// Logout
logoutBtn.addEventListener("click", async () => {
  await supabaseClient.auth.signOut();
  currentUser = null;
  activeShopUserId = null;
  isAdminUser = false;
  adminDirectoryData = [];
  editingTargetShop = null;
  pendingSignupData = null;
  adminNavCard.style.display = "none";
  adminRoleBadge.style.display = "none";
  adminControlBanner.style.display = "none";
  adminEditProfileCard.style.display = "none";
  dashboard.style.display = "none";
  authSection.style.display = "block";
  authTabsWrap.style.display = "flex";
  otpForm.style.display = "none";
  loginForm.reset();
  clearAuthMessage();
});

function clampQuantities(row, priority = "disc") {
  const bought = Math.max(0, Number(row.qty) || 0);
  let regSold = Math.max(0, Number(row.soldQty) || 0);
  let discSold = Math.max(0, Number(row.discQty) || 0);

  if (priority === "disc") {
    discSold = Math.min(discSold, bought);
    if (regSold + discSold > bought) {
      regSold = Math.max(0, bought - discSold);
    }
  } else {
    regSold = Math.min(regSold, bought);
    if (regSold + discSold > bought) {
      discSold = Math.max(0, bought - regSold);
    }
  }

  row.qty = bought;
  row.soldQty = regSold;
  row.discQty = discSold;
}

async function openDashboard(user) {
  currentUser = user;

  const { data: profile } = await supabaseClient
    .from("shop_profiles")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle();

  const shopName = profile?.shop_name || user.user_metadata?.shop_name || "My Shop";
  const ownerName = profile?.owner_name || user.user_metadata?.owner_name || "Owner";
  isAdminUser = Boolean(profile?.is_admin);

  if (!profile) {
    await supabaseClient.from("shop_profiles").upsert({
      user_id: user.id,
      shop_name: shopName,
      owner_name: ownerName,
      email: user.email
    });
  }

  if (isAdminUser) {
    adminRoleBadge.style.display = "inline-flex";
    adminNavCard.style.display = "flex";
    await loadAdminDirectory();
  } else {
    adminRoleBadge.style.display = "none";
    adminNavCard.style.display = "none";
  }

  await loadShopWorkspace(user.id, shopName, ownerName, user.email);

  authSection.style.display = "none";
  dashboard.style.display = "block";
  switchTab(isAdminUser ? "admin" : "buying");
}

// Loads ANY shopkeeper's workspace into the 3-tab ledger (for owner OR Master Admin)
async function loadShopWorkspace(targetUserId, shopName, ownerName, email) {
  activeShopUserId = targetUserId;

  shopTitle.textContent = shopName;
  shopAvatar.textContent = (shopName || "S").charAt(0).toUpperCase();
  ownerSubtitle.textContent = `Owner: ${ownerName} • ${email}`;

  // Show admin control banner if Master Admin is managing another shopkeeper's store
  if (isAdminUser && targetUserId !== currentUser.id) {
    adminControlBanner.style.display = "flex";
    adminManagingText.textContent = `Managing: ${shopName} (${ownerName} • ${email})`;
  } else {
    adminControlBanner.style.display = "none";
  }

  const { data: rows, error } = await supabaseClient
    .from("shop_products")
    .select("*")
    .eq("user_id", targetUserId)
    .order("sort_order", { ascending: true });

  if (error) {
    showToast("Failed to load shop products from Supabase");
    console.error(error);
  }

  if (rows && rows.length > 0) {
    shopState.buying = rows.map((r) => ({
      id: r.id,
      particular: r.particular || "",
      qty: Number(r.qty) || 0,
      unit: r.unit || "pcs",
      buyPrice: Number(r.buy_price) || 0
    }));

    shopState.selling = rows.map((r) => {
      const row = {
        id: r.id,
        particular: r.particular || "",
        qty: Number(r.qty) || 0,
        soldQty: Number(r.sold_qty) || 0,
        discQty: Number(r.disc_qty) || 0,
        discPrice: Number(r.disc_price) || 0,
        unit: r.unit || "pcs",
        buyPrice: Number(r.buy_price) || 0,
        sellPrice: Number(r.sell_price) || 0
      };
      clampQuantities(row, "disc");
      return row;
    });
  } else {
    const firstId = crypto.randomUUID();
    shopState = {
      buying: [{ id: firstId, particular: "", qty: 1, unit: "kg", buyPrice: 0 }],
      selling: [{
        id: firstId,
        particular: "",
        qty: 1,
        soldQty: 0,
        discQty: 0,
        discPrice: 0,
        unit: "kg",
        buyPrice: 0,
        sellPrice: 0
      }]
    };
    await syncNowToSupabase();
  }

  setSyncBadge("synced");
  renderAll();
}

// ==========================================
// MASTER ADMIN COMPLETE ACCESS FUNCTIONS
// ==========================================
async function loadAdminDirectory() {
  if (!isAdminUser) return;

  const [{ data: profiles, error: profErr }, { data: products, error: prodErr }] = await Promise.all([
    supabaseClient.from("shop_profiles").select("*").order("created_at", { ascending: false }),
    supabaseClient.from("shop_products").select("*").order("sort_order", { ascending: true })
  ]);

  if (profErr || prodErr) {
    console.error("Admin fetch error:", profErr || prodErr);
    showToast("Failed to load shopkeeper directory");
    return;
  }

  const productsByUser = new Map();
  (products || []).forEach((p) => {
    if (!productsByUser.has(p.user_id)) productsByUser.set(p.user_id, []);
    productsByUser.get(p.user_id).push(p);
  });

  let networkBuy = 0;
  let networkRev = 0;
  let networkPnL = 0;

  adminDirectoryData = (profiles || []).map((prof) => {
    const userProducts = productsByUser.get(prof.user_id) || [];
    let totalBuyCost = 0;
    let totalRevenue = 0;
    let soldCostBasis = 0;

    userProducts.forEach((p) => {
      const bought = Number(p.qty) || 0;
      const buyPrice = Number(p.buy_price) || 0;
      const sellPrice = Number(p.sell_price) || 0;
      const regSold = Number(p.sold_qty) || 0;
      const discSold = Number(p.disc_qty) || 0;
      const discPrice = Number(p.disc_price) || 0;

      totalBuyCost += bought * buyPrice;
      totalRevenue += regSold * sellPrice + discSold * discPrice;
      soldCostBasis += (regSold + discSold) * buyPrice;
    });

    const netPnL = totalRevenue - soldCostBasis;
    networkBuy += totalBuyCost;
    networkRev += totalRevenue;
    networkPnL += netPnL;

    return {
      ...prof,
      products: userProducts,
      itemCount: userProducts.length,
      totalBuyCost,
      totalRevenue,
      netPnL
    };
  });

  navAdminShopCount.textContent = `${adminDirectoryData.length} ${adminDirectoryData.length === 1 ? "shop" : "shops"}`;
  adminTotalShops.textContent = String(adminDirectoryData.length);
  adminTotalBuy.textContent = formatMoney(networkBuy);
  adminTotalRev.textContent = formatMoney(networkRev);

  adminTotalPnL.classList.remove("profit-text", "loss-text");
  if (networkPnL > 0) {
    adminTotalPnL.textContent = `+${formatMoney(networkPnL)}`;
    adminTotalPnL.classList.add("profit-text");
  } else if (networkPnL < 0) {
    adminTotalPnL.textContent = `-${formatMoney(Math.abs(networkPnL))}`;
    adminTotalPnL.classList.add("loss-text");
  } else {
    adminTotalPnL.textContent = "0.00";
  }

  renderAdminTable(adminSearchInput?.value || "");
}

function renderAdminTable(query = "") {
  const q = query.trim().toLowerCase();
  const filtered = adminDirectoryData.filter(
    (s) =>
      (s.shop_name || "").toLowerCase().includes(q) ||
      (s.owner_name || "").toLowerCase().includes(q) ||
      (s.email || "").toLowerCase().includes(q)
  );

  adminShopsTableBody.innerHTML = "";

  if (filtered.length === 0) {
    adminShopsTableBody.innerHTML = `
      <tr>
        <td colspan="8" class="empty-cell">No matching shopkeepers found.</td>
      </tr>
    `;
    return;
  }

  filtered.forEach((shop, idx) => {
    const isCurrentActive = shop.user_id === activeShopUserId;
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${idx + 1}</td>
      <td>
        <strong>${escapeHtml(shop.shop_name)}</strong>
        ${shop.is_admin ? `<span class="badge badge-stock" style="margin-left:4px;">Admin</span>` : ""}
        ${isCurrentActive ? `<span class="badge badge-profit" style="margin-left:4px;">Active</span>` : ""}
      </td>
      <td>${escapeHtml(shop.owner_name)}</td>
      <td>${escapeHtml(shop.email)}</td>
      <td class="num">${shop.itemCount}</td>
      <td class="num"><strong>${formatMoney(shop.totalRevenue)}</strong></td>
      <td class="num">
        <span class="badge ${shop.netPnL >= 0 ? "badge-profit" : "badge-loss"}">
          ${shop.netPnL >= 0 ? "+" : "-"}${formatMoney(Math.abs(shop.netPnL))}
        </span>
      </td>
      <td>
        <div style="display: flex; gap: 6px; flex-wrap: wrap;">
          <button type="button" class="btn btn-accent" data-action="manage" style="padding: 5px 10px; font-size: 0.8rem;">
            Open Full Shop
          </button>
          <button type="button" class="btn btn-secondary" data-action="edit" style="padding: 5px 10px; font-size: 0.8rem;">
            Edit / Role
          </button>
        </div>
      </td>
    `;

    // Switch entire 3-tab dashboard into managing this shopkeeper's store
    tr.querySelector('[data-action="manage"]').addEventListener("click", async () => {
      await loadShopWorkspace(shop.user_id, shop.shop_name, shop.owner_name, shop.email);
      switchTab("buying");
      showToast(`Now managing ${shop.shop_name}`);
    });

    // Open profile & role editor
    tr.querySelector('[data-action="edit"]').addEventListener("click", () => {
      editingTargetShop = shop;
      adminEditEmailHint.textContent = `Account Email: ${shop.email} (User ID: ${shop.user_id})`;
      editShopNameInput.value = shop.shop_name || "";
      editOwnerNameInput.value = shop.owner_name || "";
      editRoleSelect.value = shop.is_admin ? "true" : "false";
      adminEditProfileCard.style.display = "block";
      adminEditProfileCard.scrollIntoView({ behavior: "smooth" });
    });

    adminShopsTableBody.appendChild(tr);
  });
}

// Save edited shopkeeper profile or role
if (adminEditProfileForm) {
  adminEditProfileForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!editingTargetShop || !isAdminUser) return;

    const updatedShopName = editShopNameInput.value.trim();
    const updatedOwnerName = editOwnerNameInput.value.trim();
    const updatedIsAdmin = editRoleSelect.value === "true";

    const { error } = await supabaseClient
      .from("shop_profiles")
      .update({
        shop_name: updatedShopName,
        owner_name: updatedOwnerName,
        is_admin: updatedIsAdmin
      })
      .eq("user_id", editingTargetShop.user_id);

    if (error) {
      showToast(`Update failed: ${error.message}`);
      return;
    }

    if (activeShopUserId === editingTargetShop.user_id) {
      shopTitle.textContent = updatedShopName;
      shopAvatar.textContent = updatedShopName.charAt(0).toUpperCase();
      ownerSubtitle.textContent = `Owner: ${updatedOwnerName} • ${editingTargetShop.email}`;
    }

    adminEditProfileCard.style.display = "none";
    editingTargetShop = null;
    await loadAdminDirectory();
    showToast("Shopkeeper profile & permissions updated");
  });
}

// Delete shopkeeper's profile and inventory records
if (adminDeleteShopBtn) {
  adminDeleteShopBtn.addEventListener("click", async () => {
    if (!editingTargetShop || !isAdminUser) return;
    if (editingTargetShop.user_id === currentUser.id) {
      showToast("You cannot delete your own active Master Admin account");
      return;
    }

    const confirmed = window.confirm(
      `Delete all inventory and profile data for "${editingTargetShop.shop_name}" (${editingTargetShop.email})?`
    );
    if (!confirmed) return;

    await supabaseClient.from("shop_products").delete().eq("user_id", editingTargetShop.user_id);
    const { error } = await supabaseClient.from("shop_profiles").delete().eq("user_id", editingTargetShop.user_id);

    if (error) {
      showToast(`Delete failed: ${error.message}`);
      return;
    }

    if (activeShopUserId === editingTargetShop.user_id) {
      const ownShop = adminDirectoryData.find((s) => s.user_id === currentUser.id);
      if (ownShop) {
        await loadShopWorkspace(ownShop.user_id, ownShop.shop_name, ownShop.owner_name, ownShop.email);
      }
    }

    adminEditProfileCard.style.display = "none";
    editingTargetShop = null;
    await loadAdminDirectory();
    showToast("Shopkeeper removed from directory");
  });
}

if (closeAdminEditBtn) {
  closeAdminEditBtn.addEventListener("click", () => {
    adminEditProfileCard.style.display = "none";
    editingTargetShop = null;
  });
}

if (backToAdminListBtn) {
  backToAdminListBtn.addEventListener("click", () => switchTab("admin"));
}

if (returnOwnShopBtn) {
  returnOwnShopBtn.addEventListener("click", async () => {
    if (!currentUser) return;
    const ownShop = adminDirectoryData.find((s) => s.user_id === currentUser.id);
    if (ownShop) {
      await loadShopWorkspace(ownShop.user_id, ownShop.shop_name, ownShop.owner_name, ownShop.email);
      switchTab("buying");
      showToast("Switched back to your own shop");
    }
  });
}

if (adminSearchInput) {
  adminSearchInput.addEventListener("input", (e) => renderAdminTable(e.target.value));
}

if (adminRefreshBtn) {
  adminRefreshBtn.addEventListener("click", async () => {
    await loadAdminDirectory();
    showToast("Shopkeeper directory refreshed");
  });
}

if (adminExportCsvBtn) {
  adminExportCsvBtn.addEventListener("click", () => {
    const headers = ["No", "Shop Name", "Owner Name", "Email", "Role", "Products Count", "Total Buy Cost", "Total Sales Revenue", "Net Profit or Loss"];
    const rows = adminDirectoryData.map((s, idx) => [
      idx + 1,
      `"${String(s.shop_name || "").replace(/"/g, '""')}"`,
      `"${String(s.owner_name || "").replace(/"/g, '""')}"`,
      s.email || "",
      s.is_admin ? "Admin" : "Shopkeeper",
      s.itemCount,
      s.totalBuyCost.toFixed(2),
      s.totalRevenue.toFixed(2),
      s.netPnL.toFixed(2)
    ].join(","));

    const csvContent = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `all_shopkeepers_report_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showToast("All shopkeepers exported to CSV");
  });
}

// ==========================================
// SHOPKEEPER LEDGER & CLOUD SYNC FUNCTIONS
// ==========================================
function persistState() {
  if (!activeShopUserId) return;
  setSyncBadge("saving");
  clearTimeout(syncTimer);
  syncTimer = setTimeout(() => {
    syncNowToSupabase();
  }, 550);
}

async function syncNowToSupabase() {
  if (!activeShopUserId) return;

  const sellMap = new Map(shopState.selling.map((s) => [s.id, s]));
  const payload = shopState.buying.map((b, index) => {
    const s = sellMap.get(b.id) || {};
    return {
      id: b.id,
      user_id: activeShopUserId,
      particular: b.particular || "",
      qty: Number(b.qty) || 0,
      unit: b.unit || "pcs",
      buy_price: Number(b.buyPrice) || 0,
      sell_price: Number(s.sellPrice) || 0,
      sold_qty: Number(s.soldQty) || 0,
      disc_qty: Number(s.discQty) || 0,
      disc_price: Number(s.discPrice) || 0,
      sort_order: index,
      updated_at: new Date().toISOString()
    };
  });

  const { error } = await supabaseClient
    .from("shop_products")
    .upsert(payload, { onConflict: "id" });

  if (error) {
    console.error("Supabase sync error:", error);
    setSyncBadge("error");
    showToast("Cloud sync error — check RLS policies");
  } else {
    setSyncBadge("synced");
  }
}

async function deleteProductFromSupabase(productId) {
  if (!activeShopUserId) return;
  setSyncBadge("saving");
  const { error } = await supabaseClient
    .from("shop_products")
    .delete()
    .eq("id", productId)
    .eq("user_id", activeShopUserId);

  if (error) {
    console.error("Supabase delete error:", error);
    setSyncBadge("error");
  } else {
    setSyncBadge("synced");
  }
}

function formatMoney(val) {
  return Number(val || 0).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function formatQty(val) {
  const num = Number(val || 0);
  return Number.isInteger(num) ? String(num) : num.toFixed(2).replace(/\.?0+$/, "");
}

function syncBuyingItemToSelling(buyingItem, wasSellSameAsBuy) {
  let sellRow = shopState.selling.find((s) => s.id === buyingItem.id);
  const boughtQty = Number(buyingItem.qty) || 0;

  if (!sellRow) {
    sellRow = {
      id: buyingItem.id,
      particular: buyingItem.particular,
      qty: boughtQty,
      soldQty: 0,
      discQty: 0,
      discPrice: Number(buyingItem.buyPrice) || 0,
      unit: buyingItem.unit || "pcs",
      buyPrice: Number(buyingItem.buyPrice) || 0,
      sellPrice: Number(buyingItem.buyPrice) || 0
    };
    shopState.selling.push(sellRow);
  } else {
    sellRow.particular = buyingItem.particular;
    sellRow.qty = boughtQty;
    sellRow.unit = buyingItem.unit || "pcs";
    sellRow.buyPrice = Number(buyingItem.buyPrice) || 0;
    if (wasSellSameAsBuy) {
      sellRow.sellPrice = sellRow.buyPrice;
      if (Number(sellRow.discQty) === 0) {
        sellRow.discPrice = sellRow.buyPrice;
      }
    }
    clampQuantities(sellRow, "disc");
  }
}

function renderBuyingTable(animateLast = false) {
  buyingTableBody.innerHTML = "";

  shopState.buying.forEach((item, index) => {
    const currentUnit = item.unit || "pcs";
    const totalBuy = (Number(item.qty) || 0) * (Number(item.buyPrice) || 0);
    const tr = document.createElement("tr");
    if (animateLast && index === shopState.buying.length - 1) {
      tr.classList.add("animate-row");
    }

    const optionsHtml = UNIT_OPTIONS.map(
      (u) => `<option value="${u}" ${u === currentUnit ? "selected" : ""}>${u}</option>`
    ).join("");

    tr.innerHTML = `
      <td>${index + 1}</td>
      <td>
        <input type="text" value="${escapeHtml(item.particular)}" placeholder="e.g., Basmati Rice or Chocolate" data-field="particular" />
      </td>
      <td>
        <input type="number" min="0" step="any" value="${item.qty}" class="num" data-field="qty" />
      </td>
      <td>
        <select data-field="unit">${optionsHtml}</select>
      </td>
      <td>
        <div class="price-unit-wrap">
          <input type="number" min="0" step="any" value="${item.buyPrice}" class="num" data-field="buyPrice" />
          <span class="unit-suffix" data-role="buyUnitLabel">/ ${escapeHtml(currentUnit)}</span>
        </div>
      </td>
      <td class="num"><strong data-role="rowTotalBuy">${formatMoney(totalBuy)}</strong></td>
      <td>
        <button type="button" class="btn btn-danger-sm" ${shopState.buying.length === 1 ? "disabled" : ""}>
          Remove
        </button>
      </td>
    `;

    const rowTotalEl = tr.querySelector('[data-role="rowTotalBuy"]');
    const buyUnitLabelEl = tr.querySelector('[data-role="buyUnitLabel"]');

    const handleFieldChange = (e) => {
      const field = e.target.dataset.field;
      const sellRow = shopState.selling.find((s) => s.id === item.id);
      const wasSellSameAsBuy = !sellRow || Number(sellRow.sellPrice) === Number(item.buyPrice);

      if (field === "particular" || field === "unit") {
        item[field] = e.target.value;
      } else {
        item[field] = parseFloat(e.target.value) || 0;
      }

      if (field === "unit") {
        buyUnitLabelEl.textContent = `/ ${item.unit}`;
      }

      const updatedTotal = (Number(item.qty) || 0) * (Number(item.buyPrice) || 0);
      rowTotalEl.textContent = formatMoney(updatedTotal);

      syncBuyingItemToSelling(item, wasSellSameAsBuy);
      persistState();
      updateSummaryOnly();
    };

    tr.querySelectorAll("input, select").forEach((el) => {
      el.addEventListener("input", handleFieldChange);
      if (el.tagName === "SELECT") {
        el.addEventListener("change", handleFieldChange);
      }
    });

    tr.querySelector("button").addEventListener("click", async () => {
      const removedId = item.id;
      shopState.buying.splice(index, 1);
      shopState.selling = shopState.selling.filter((s) => s.id !== removedId);
      renderAll();
      await deleteProductFromSupabase(removedId);
      showToast("Product deleted from Supabase");
    });

    buyingTableBody.appendChild(tr);
  });
}

function computeRowStats(row) {
  const boughtQty = Number(row.qty) || 0;
  const regSold = Number(row.soldQty) || 0;
  const discSold = Number(row.discQty) || 0;
  const totalSoldQty = regSold + discSold;
  const remainingQty = Math.max(0, boughtQty - totalSoldQty);

  const buyPrice = Number(row.buyPrice) || 0;
  const sellPrice = Number(row.sellPrice) || 0;
  const discPrice = Number(row.discPrice) || 0;

  const totalBuyCost = boughtQty * buyPrice;
  const regRevenue = regSold * sellPrice;
  const discRevenue = discSold * discPrice;
  const totalRevenue = regRevenue + discRevenue;

  const soldCostBasis = totalSoldQty * buyPrice;
  const pnl = totalRevenue - soldCostBasis;

  const discountGiven = discSold > 0 ? Math.max(0, (sellPrice - discPrice) * discSold) : 0;

  return {
    boughtQty,
    regSold,
    discSold,
    totalSoldQty,
    remainingQty,
    buyPrice,
    totalBuyCost,
    sellPrice,
    discPrice,
    totalRevenue,
    pnl,
    discountGiven
  };
}

function renderSellingTable() {
  sellingTableBody.innerHTML = "";

  if (shopState.selling.length === 0) {
    sellingTableBody.innerHTML = `
      <tr>
        <td colspan="9" class="empty-cell">
          No products added yet. Go to <strong>Purchase Ledger</strong> to add stock.
        </td>
      </tr>
    `;
    return;
  }

  shopState.selling.forEach((row, index) => {
    clampQuantities(row, "disc");
    const unit = row.unit || "pcs";
    const stats = computeRowStats(row);

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${index + 1}</td>
      <td><strong>${escapeHtml(row.particular) || "<em class='muted-italic'>Unnamed Product</em>"}</strong></td>
      <td class="num">${formatQty(stats.boughtQty)} <span class="unit-tag">${escapeHtml(unit)}</span></td>
      <td class="num">${formatMoney(stats.buyPrice)} <span class="unit-suffix">/ ${escapeHtml(unit)}</span></td>
      <td>
        <div class="price-unit-wrap">
          <input type="number" min="0" step="any" value="${stats.sellPrice}" class="num" data-field="sellPrice" aria-label="Fixed selling price" />
          <span class="unit-suffix">/ ${escapeHtml(unit)}</span>
        </div>
      </td>
      <td>
        <div class="price-unit-wrap">
          <input type="number" min="0" max="${stats.boughtQty}" step="any" value="${stats.regSold}" class="num" data-field="soldQty" aria-label="Regular sold quantity" />
          <span class="unit-suffix">${escapeHtml(unit)}</span>
        </div>
        <div class="quick-btns">
          <button type="button" class="btn-chip" data-reg-add="1">+1</button>
          <button type="button" class="btn-chip" data-reg-add="5">+5</button>
          <button type="button" class="btn-chip all" data-reg-set="all">All</button>
        </div>
      </td>
      <td>
        <div class="disc-box">
          <div class="disc-row">
            <span class="disc-label">Qty:</span>
            <input type="number" min="0" max="${stats.boughtQty}" step="any" value="${stats.discSold}" class="num" data-field="discQty" aria-label="Discounted sold quantity" />
            <span class="unit-suffix">${escapeHtml(unit)}</span>
          </div>
          <div class="disc-row">
            <span class="disc-label">@ Rs:</span>
            <input type="number" min="0" step="any" value="${stats.discPrice}" class="num" data-field="discPrice" aria-label="Discounted price per unit" />
            <span class="unit-suffix">/ ${escapeHtml(unit)}</span>
          </div>
          <div class="quick-btns">
            <button type="button" class="btn-chip disc" data-disc-add="1">+1 Disc</button>
            <button type="button" class="btn-chip disc" data-disc-set="rem">Rem. Disc</button>
          </div>
          <div class="disc-summary" data-role="discInfo">
            ${stats.discSold > 0
              ? (stats.discountGiven > 0
                  ? `Discount given: -${formatMoney(stats.discountGiven)}`
                  : `Sold @ ${formatMoney(stats.discPrice)} / ${escapeHtml(unit)}`)
              : "No discounted units"}
          </div>
        </div>
      </td>
      <td class="num">
        <span data-role="remainingBadge" class="badge ${stats.remainingQty === 0 ? "badge-profit" : "badge-stock"}">
          ${stats.remainingQty === 0 ? "Sold Out" : `${formatQty(stats.remainingQty)} ${escapeHtml(unit)}`}
        </span>
      </td>
      <td class="num">
        <div style="margin-bottom: 4px;">
          <strong data-role="rowTotalSell">${formatMoney(stats.totalRevenue)}</strong>
        </div>
        <span data-role="rowPnlBadge" class="badge ${stats.pnl >= 0 ? "badge-profit" : "badge-loss"}">
          ${stats.pnl >= 0 ? "Profit" : "Loss"}: ${formatMoney(Math.abs(stats.pnl))}
        </span>
      </td>
    `;

    const sellInput = tr.querySelector('input[data-field="sellPrice"]');
    const regSoldInput = tr.querySelector('input[data-field="soldQty"]');
    const discQtyInput = tr.querySelector('input[data-field="discQty"]');
    const discPriceInput = tr.querySelector('input[data-field="discPrice"]');

    const discInfoEl = tr.querySelector('[data-role="discInfo"]');
    const remainingBadgeEl = tr.querySelector('[data-role="remainingBadge"]');
    const rowTotalSellEl = tr.querySelector('[data-role="rowTotalSell"]');
    const rowPnlBadgeEl = tr.querySelector('[data-role="rowPnlBadge"]');

    function refreshSellingRowInPlace() {
      const s = computeRowStats(row);

      if (s.discSold > 0) {
        discInfoEl.textContent = s.discountGiven > 0
          ? `Discount given: -${formatMoney(s.discountGiven)}`
          : `Sold @ ${formatMoney(s.discPrice)} / ${unit}`;
      } else {
        discInfoEl.textContent = "No discounted units";
      }

      remainingBadgeEl.className = `badge ${s.remainingQty === 0 ? "badge-profit" : "badge-stock"}`;
      remainingBadgeEl.textContent = s.remainingQty === 0 ? "Sold Out" : `${formatQty(s.remainingQty)} ${unit}`;

      rowTotalSellEl.textContent = formatMoney(s.totalRevenue);
      rowPnlBadgeEl.className = `badge ${s.pnl >= 0 ? "badge-profit" : "badge-loss"}`;
      rowPnlBadgeEl.textContent = `${s.pnl >= 0 ? "Profit" : "Loss"}: ${formatMoney(Math.abs(s.pnl))}`;

      persistState();
      updateSummaryOnly();
    }

    sellInput.addEventListener("input", (e) => {
      const prevSell = Number(row.sellPrice) || 0;
      row.sellPrice = parseFloat(e.target.value) || 0;
      if ((Number(row.discQty) || 0) === 0 && (Number(row.discPrice) || 0) === prevSell) {
        row.discPrice = row.sellPrice;
        discPriceInput.value = row.discPrice;
      }
      refreshSellingRowInPlace();
    });

    regSoldInput.addEventListener("input", (e) => {
      const raw = e.target.value;
      if (raw === "") {
        row.soldQty = 0;
        refreshSellingRowInPlace();
        return;
      }
      let val = parseFloat(raw);
      if (isNaN(val) || val < 0) val = 0;
      const bought = Number(row.qty) || 0;
      if (val > bought) {
        val = bought;
        regSoldInput.value = val;
      }
      row.soldQty = val;
      if (row.soldQty + (Number(row.discQty) || 0) > bought) {
        row.discQty = Math.max(0, bought - row.soldQty);
        discQtyInput.value = row.discQty;
      }
      refreshSellingRowInPlace();
    });

    discQtyInput.addEventListener("input", (e) => {
      const raw = e.target.value;
      if (raw === "") {
        row.discQty = 0;
        refreshSellingRowInPlace();
        return;
      }
      let val = parseFloat(raw);
      if (isNaN(val) || val < 0) val = 0;
      const bought = Number(row.qty) || 0;
      if (val > bought) {
        val = bought;
        discQtyInput.value = val;
      }
      row.discQty = val;
      if ((Number(row.soldQty) || 0) + row.discQty > bought) {
        row.soldQty = Math.max(0, bought - row.discQty);
        regSoldInput.value = row.soldQty;
      }
      refreshSellingRowInPlace();
    });

    discPriceInput.addEventListener("input", (e) => {
      row.discPrice = parseFloat(e.target.value) || 0;
      refreshSellingRowInPlace();
    });

    tr.querySelectorAll("[data-reg-add], [data-reg-set]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const maxReg = Math.max(0, (Number(row.qty) || 0) - (Number(row.discQty) || 0));
        if (btn.dataset.regSet === "all") {
          row.soldQty = maxReg;
        } else {
          const inc = Number(btn.dataset.regAdd) || 0;
          row.soldQty = Math.min(maxReg, (Number(row.soldQty) || 0) + inc);
        }
        regSoldInput.value = row.soldQty;
        refreshSellingRowInPlace();
      });
    });

    tr.querySelectorAll("[data-disc-add], [data-disc-set]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const bought = Number(row.qty) || 0;
        if (btn.dataset.discSet === "rem") {
          const rem = Math.max(0, bought - (Number(row.soldQty) || 0) - (Number(row.discQty) || 0));
          row.discQty = (Number(row.discQty) || 0) + rem;
        } else {
          const inc = Number(btn.dataset.discAdd) || 0;
          row.discQty = Math.min(bought, (Number(row.discQty) || 0) + inc);
          if ((Number(row.soldQty) || 0) + row.discQty > bought) {
            row.soldQty = Math.max(0, bought - row.discQty);
            regSoldInput.value = row.soldQty;
          }
        }
        discQtyInput.value = row.discQty;
        refreshSellingRowInPlace();
      });
    });

    sellingTableBody.appendChild(tr);
  });
}

function updateSummaryOnly() {
  const totalBuying = shopState.buying.reduce(
    (sum, item) => sum + (Number(item.qty) || 0) * (Number(item.buyPrice) || 0),
    0
  );

  let totalSelling = 0;
  let totalDiscount = 0;
  let soldCostBasis = 0;
  let unsoldStockCost = 0;
  let soldItemsCount = 0;

  productSummaryList.innerHTML = "";
  summaryTableBody.innerHTML = "";

  if (shopState.selling.length === 0) {
    summaryTableBody.innerHTML = `
      <tr>
        <td colspan="11" class="empty-cell">No products recorded yet.</td>
      </tr>
    `;
  }

  shopState.selling.forEach((row, index) => {
    clampQuantities(row, "disc");
    const stats = computeRowStats(row);
    const unit = row.unit || "pcs";
    const name = escapeHtml(row.particular) || "Unnamed Product";

    totalSelling += stats.totalRevenue;
    totalDiscount += stats.discountGiven;
    soldCostBasis += stats.totalSoldQty * stats.buyPrice;
    unsoldStockCost += stats.remainingQty * stats.buyPrice;
    if (stats.totalSoldQty > 0) soldItemsCount++;

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${index + 1}</td>
      <td><strong>${name}</strong></td>
      <td><span class="unit-tag">${escapeHtml(unit)}</span></td>
      <td class="num">${formatQty(stats.boughtQty)}</td>
      <td class="num">${formatMoney(stats.buyPrice)}</td>
      <td class="num"><strong>${formatMoney(stats.totalBuyCost)}</strong></td>
      <td class="num">${formatMoney(stats.sellPrice)}</td>
      <td class="num">${formatQty(stats.regSold)}</td>
      <td class="num">
        ${stats.discSold > 0
          ? `${formatQty(stats.discSold)} @ ${formatMoney(stats.discPrice)}
             <span class="disc-sub-note">Disc: -${formatMoney(stats.discountGiven)}</span>`
          : "<span style='color: var(--muted);'>0</span>"}
      </td>
      <td class="num">
        <span class="badge ${stats.remainingQty === 0 ? "badge-profit" : "badge-stock"}">
          ${stats.remainingQty === 0 ? "Sold Out" : `${formatQty(stats.remainingQty)} ${escapeHtml(unit)}`}
        </span>
      </td>
      <td class="num">
        <div style="margin-bottom: 4px;"><strong>${formatMoney(stats.totalRevenue)}</strong></div>
        <span class="badge ${stats.pnl >= 0 ? "badge-profit" : "badge-loss"}">
          ${stats.pnl >= 0 ? "Profit" : "Loss"}: ${formatMoney(Math.abs(stats.pnl))}
        </span>
      </td>
    `;
    summaryTableBody.appendChild(tr);

    const li = document.createElement("li");
    const pnlBadgeClass = stats.pnl >= 0 ? "badge-profit" : "badge-loss";
    li.innerHTML = `
      <div>
        <strong>${name}</strong>
        <div class="item-sub">
          Sold ${formatQty(stats.totalSoldQty)} / ${formatQty(stats.boughtQty)} ${escapeHtml(unit)}
        </div>
      </div>
      <span class="badge ${pnlBadgeClass}">
        ${stats.pnl >= 0 ? "+" : "-"}${formatMoney(Math.abs(stats.pnl))}
      </span>
    `;
    productSummaryList.appendChild(li);
  });

  const netPnL = totalSelling - soldCostBasis;

  summaryTableFoot.innerHTML = `
    <tr>
      <td colspan="5" class="num">GRAND TOTALS</td>
      <td class="num">${formatMoney(totalBuying)}</td>
      <td colspan="2"></td>
      <td class="num disc-text">${totalDiscount > 0 ? `Disc: -${formatMoney(totalDiscount)}` : "0.00"}</td>
      <td class="num" style="font-size: 0.8rem; color: var(--muted);">Stock: ${formatMoney(unsoldStockCost)}</td>
      <td class="num">
        <div style="margin-bottom: 4px;">Rev: ${formatMoney(totalSelling)}</div>
        <span class="badge ${netPnL >= 0 ? "badge-profit" : "badge-loss"}">
          Net ${netPnL >= 0 ? "Profit" : "Loss"}: ${formatMoney(Math.abs(netPnL))}
        </span>
      </td>
    </tr>
  `;

  const itemCount = shopState.buying.length;
  navBuyCount.textContent = `${itemCount} ${itemCount === 1 ? "item" : "items"}`;
  navSoldCount.textContent = `${soldItemsCount} sold`;
  navPnlBadge.textContent = `${netPnL >= 0 ? "+" : "-"}${formatMoney(Math.abs(netPnL))}`;

  totalBuyingDisplay.textContent = formatMoney(totalBuying);
  totalSellingDisplay.textContent = formatMoney(totalSelling);
  totalDiscountDisplay.textContent = totalDiscount > 0 ? `-${formatMoney(totalDiscount)}` : "0.00";
  unsoldValueDisplay.textContent = formatMoney(unsoldStockCost);

  netPnLDisplay.classList.remove("profit-text", "loss-text");
  if (netPnL > 0) {
    netPnLDisplay.textContent = `+${formatMoney(netPnL)} (Profit)`;
    netPnLDisplay.classList.add("profit-text");
  } else if (netPnL < 0) {
    netPnLDisplay.textContent = `-${formatMoney(Math.abs(netPnL))} (Loss)`;
    netPnLDisplay.classList.add("loss-text");
  } else {
    netPnLDisplay.textContent = `0.00 (Break-even)`;
  }

  const maxScale = Math.max(soldCostBasis, totalSelling, totalDiscount, 1);
  barCostText.textContent = formatMoney(soldCostBasis);
  barCostFill.style.width = `${Math.min(100, (soldCostBasis / maxScale) * 100)}%`;

  barRevText.textContent = formatMoney(totalSelling);
  barRevFill.style.width = `${Math.min(100, (totalSelling / maxScale) * 100)}%`;

  barDiscText.textContent = formatMoney(totalDiscount);
  barDiscFill.style.width = `${Math.min(100, (totalDiscount / maxScale) * 100)}%`;
}

exportCsvBtn.addEventListener("click", () => {
  const headers = [
    "No",
    "Product Name",
    "Unit",
    "Bought Qty",
    "Buy Price Per Unit",
    "Total Buy Cost",
    "Fixed Sell Price Per Unit",
    "Regular Sold Qty",
    "Discounted Sold Qty",
    "Discounted Price Per Unit",
    "Total Discount Given",
    "Remaining Stock",
    "Total Revenue",
    "Net Profit or Loss"
  ];

  const rows = shopState.selling.map((row, idx) => {
    const s = computeRowStats(row);
    return [
      idx + 1,
      `"${String(row.particular || "Unnamed Product").replace(/"/g, '""')}"`,
      row.unit || "pcs",
      s.boughtQty,
      s.buyPrice.toFixed(2),
      s.totalBuyCost.toFixed(2),
      s.sellPrice.toFixed(2),
      s.regSold,
      s.discSold,
      s.discPrice.toFixed(2),
      s.discountGiven.toFixed(2),
      s.remainingQty,
      s.totalRevenue.toFixed(2),
      s.pnl.toFixed(2)
    ].join(",");
  });

  const csvContent = [headers.join(","), ...rows].join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `shop_summary_${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
  showToast("Summary exported as CSV");
});

function renderAll() {
  renderBuyingTable();
  renderSellingTable();
  updateSummaryOnly();
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

addBuyRowBtn.addEventListener("click", () => {
  const newId = crypto.randomUUID();
  const newItem = {
    id: newId,
    particular: "",
    qty: 1,
    unit: "pcs",
    buyPrice: 0
  };
  shopState.buying.push(newItem);
  syncBuyingItemToSelling(newItem, true);
  persistState();
  renderBuyingTable(true);
  updateSummaryOnly();

  const lastInput = buyingTableBody.querySelector('tr:last-child input[data-field="particular"]');
  if (lastInput) lastInput.focus();
  showToast("New product row added");
});

markAllSoldBtn.addEventListener("click", () => {
  shopState.selling.forEach((row) => {
    const discSold = Math.max(0, Number(row.discQty) || 0);
    row.soldQty = Math.max(0, (Number(row.qty) || 0) - discSold);
  });
  persistState();
  renderSellingTable();
  updateSummaryOnly();
  showToast("All remaining stock marked as sold");
});

// Check active Supabase session on page load
(async function init() {
  const { data: { session } } = await supabaseClient.auth.getSession();
  if (session?.user) {
    await openDashboard(session.user);
  }
})();