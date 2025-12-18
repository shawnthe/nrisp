// script.js - FIXED LOGIN ISSUE + NEW ADMIN EMAIL
document.addEventListener('DOMContentLoaded', function () {
  const loginForm = document.getElementById('loginForm');
  const loginBtn = document.getElementById('loginBtn');
  const loginSpin = document.getElementById('loginSpin');

  const authContainer = document.getElementById('authContainer');
  const dashboard = document.getElementById('dashboard');
  const welcomeText = document.getElementById('welcomeText');

  const successModalEl = document.getElementById('successModal');
  const successModal = new bootstrap.Modal(successModalEl);
  const modalTitle = document.getElementById('modalTitle');
  const modalMsg = document.getElementById('modalMsg');
  const dashboardRedirect = document.getElementById('dashboardRedirect');

  const logoutBtn = document.getElementById('logoutBtn');
  const moduleCards = document.querySelectorAll('.module-card');
  const moduleButtons = document.querySelectorAll('.module-enter');
  const moduleContent = document.getElementById('moduleContent');

  // FIXED: Ensure default admin with NEW EMAIL
  ensureDefaultAdmin();

  // LOGIN
  loginForm.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!loginForm.checkValidity()) {
      loginForm.classList.add('was-validated');
      return;
    }

    const email = document.getElementById('loginEmail').value.trim();
    const pass = document.getElementById('loginPass').value;

    showLoading(loginBtn, loginSpin, true);

    setTimeout(() => {
      const users = getUsers();
      const user = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === pass);

      showLoading(loginBtn, loginSpin, false);

      if (!user) {
        modalTitle.textContent = 'Login Failed';
        modalMsg.textContent = 'Invalid email or password. Use: admin@nrispat.com / Admin@123';
        dashboardRedirect.textContent = 'Close';
        dashboardRedirect.onclick = () => successModal.hide();
        successModal.show();
        return;
      }

      // store current user
      localStorage.setItem('currentUser', JSON.stringify(user));

      modalTitle.textContent = 'Login Success!';
      modalMsg.textContent = 'Redirecting to dashboard...';
      dashboardRedirect.textContent = 'Go to Dashboard';
      dashboardRedirect.onclick = onDashboardRedirect;
      successModal.show();
    }, 800);
  });

  function onDashboardRedirect() {
    successModal.hide();
    authContainer.classList.add('d-none');
    dashboard.classList.remove('d-none');
    loadCurrentUserAndApplyRights();
  }

  // LOGOUT
  logoutBtn.addEventListener('click', function () {
    localStorage.removeItem('currentUser');
    moduleContent.innerHTML = '';
    authContainer.classList.remove('d-none');
    dashboard.classList.add('d-none');
    loginForm.reset();
    loginForm.classList.remove('was-validated');
  });

  // module click handlers
  [...moduleCards, ...moduleButtons].forEach(el => {
    el.addEventListener('click', function () {
      const moduleKey = this.dataset.module;
      openModule(moduleKey);
    });
  });

  function openModule(key) {
    const user = getCurrentUser();
    if (!user) return;

    if (!user.rights || !user.rights[key]) {
      moduleContent.innerHTML = `
        <div class="alert alert-warning mb-0">
          You do not have access to this module. Please contact an administrator.
        </div>`;
      return;
    }

    if (key === 'sales') {
      renderSalesModule();
    } else if (key === 'accounts') {
      renderAccountsModule();
    } else if (key === 'schemes') {
      renderSchemesModule();
    } else if (key === 'users') {
      if (user.role !== 'admin') {
        moduleContent.innerHTML = `
          <div class="alert alert-danger mb-0">
            Only Admin users can access User Management.
          </div>`;
      } else {
        renderUserManagementModule();
      }
    }
  }

  // SALES MODULE
  function renderSalesModule() {
    moduleContent.innerHTML = `
      <div class="card border-0 shadow-sm">
        <div class="card-body">
          <h5 class="mb-3"><i class="fas fa-chart-pie me-2"></i>Sales Distribution</h5>
          <canvas id="salesChart" height="300"></canvas>
        </div>
      </div>`;
    initPieChart();
  }

  function initPieChart() {
    const ctx = document.getElementById('salesChart').getContext('2d');
    new Chart(ctx, {
      type: 'pie',
      data: {
        labels: ['North', 'South', 'East', 'West'],
        datasets: [{
          data: [40, 25, 20, 15],
          backgroundColor: ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0']
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { position: 'bottom' },
          title: { display: true, text: 'Sales % by Region' }
        }
      }
    });
  }

  // ACCOUNTS MODULE
  function renderAccountsModule() {
    moduleContent.innerHTML = `
      <div class="card border-0 shadow-sm">
        <div class="card-body">
          <h5 class="mb-3"><i class="fas fa-coins me-2"></i>Accounts & Finance</h5>
          <p class="text-muted mb-0">Accounts dashboard will be designed here.</p>
        </div>
      </div>`;
  }

  // SCHEMES MODULE
  function renderSchemesModule() {
    moduleContent.innerHTML = `
      <div class="card border-0 shadow-sm">
        <div class="card-body">
          <h5 class="mb-3"><i class="fas fa-trophy me-2"></i>Scheme Management</h5>
          <p class="text-muted mb-0">Scheme management dashboard will be designed here.</p>
        </div>
      </div>`;
  }

  // USER MANAGEMENT MODULE
  function renderUserManagementModule() {
    moduleContent.innerHTML = `
      <div id="userManagementModule">
        <h5 class="mb-3"><i class="fas fa-users-cog me-2"></i>User Management</h5>
        <p class="text-muted small mb-3">
          Only Admin users can create or manage users and their module rights.
        </p>

        <form id="createUserForm" class="border rounded p-3 mb-4" novalidate>
          <div class="row g-3">
            <div class="col-md-4">
              <label class="form-label">Full Name</label>
              <input type="text" class="form-control" id="umName" required>
            </div>
            <div class="col-md-4">
              <label class="form-label">Email</label>
              <input type="email" class="form-control" id="umEmail" required>
            </div>
            <div class="col-md-4">
              <label class="form-label">Password</label>
              <input type="password" class="form-control" id="umPass" minlength="6" required>
            </div>
            <div class="col-md-3">
              <label class="form-label">Role</label>
              <select class="form-select" id="umRole">
                <option value="user">User</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div class="col-md-9">
              <label class="form-label d-block">Module Rights</label>
              <div class="form-check form-check-inline">
                <input class="form-check-input" type="checkbox" id="rightSales" checked>
                <label class="form-check-label" for="rightSales">Sales</label>
              </div>
              <div class="form-check form-check-inline">
                <input class="form-check-input" type="checkbox" id="rightAccounts">
                <label class="form-check-label" for="rightAccounts">Accounts</label>
              </div>
              <div class="form-check form-check-inline">
                <input class="form-check-input" type="checkbox" id="rightUsers">
                <label class="form-check-label" for="rightUsers">User Mgmt</label>
              </div>
              <div class="form-check form-check-inline">
                <input class="form-check-input" type="checkbox" id="rightSchemes">
                <label class="form-check-label" for="rightSchemes">Schemes</label>
              </div>
            </div>
          </div>
          <button class="btn btn-primary mt-3" type="submit">Create User</button>
        </form>

        <h6>Existing Users</h6>
        <div id="userList" class="table-responsive small"></div>
      </div>`;

    const createUserForm = document.getElementById('createUserForm');
    createUserForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!createUserForm.checkValidity()) {
        createUserForm.classList.add('was-validated');
        return;
      }
      addUserFromForm();
      createUserForm.reset();
      document.getElementById('rightSales').checked = true;
      document.getElementById('rightAccounts').checked = false;
      document.getElementById('rightUsers').checked = false;
      document.getElementById('rightSchemes').checked = false;
      createUserForm.classList.remove('was-validated');
      renderUserTable();
    });

    renderUserTable();
  }

  function renderUserTable() {
    const users = getUsers();
    const container = document.getElementById('userList');
    if (!container) return;

    if (users.length === 0) {
      container.innerHTML = '<p class="text-muted mb-0">No users found.</p>';
      return;
    }

    const rows = users.map(u => `
      <tr>
        <td>${u.name}</td>
        <td>${u.email}</td>
        <td>${u.role}</td>
        <td>
          S:${u.rights?.sales ? 'Y' : 'N'} |
          A:${u.rights?.accounts ? 'Y' : 'N'} |
          U:${u.rights?.users ? 'Y' : 'N'} |
          Sc:${u.rights?.schemes ? 'Y' : 'N'}
        </td>
      </tr>`).join('');

    container.innerHTML = `
      <table class="table table-sm table-striped mb-0">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
            <th>Rights</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>`;
  }

  function addUserFromForm() {
    const name = document.getElementById('umName').value.trim();
    const email = document.getElementById('umEmail').value.trim();
    const pass = document.getElementById('umPass').value;
    const role = document.getElementById('umRole').value;

    const rights = {
      sales: document.getElementById('rightSales').checked,
      accounts: document.getElementById('rightAccounts').checked,
      users: document.getElementById('rightUsers').checked,
      schemes: document.getElementById('rightSchemes').checked
    };

    const users = getUsers();

    if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
      alert('User with this email already exists.');
      return;
    }

    const userData = {
      id: Date.now(),
      name,
      email,
      password: pass,
      joined: new Date().toISOString(),
      role,
      rights
    };

    users.push(userData);
    localStorage.setItem('users.json', JSON.stringify(users, null, 2));
  }

  // helpers
  function showLoading(btn, spinner, show) {
    if (show) {
      spinner.classList.remove('d-none');
      btn.disabled = true;
    } else {
      spinner.classList.add('d-none');
      btn.disabled = false;
    }
  }

  function getUsers() {
    try {
      return JSON.parse(localStorage.getItem('users.json') || '[]');
    } catch {
      return [];
    }
  }

  function getCurrentUser() {
    try {
      return JSON.parse(localStorage.getItem('currentUser') || 'null');
    } catch {
      return null;
    }
  }

  // FIXED: Updated admin email to match HTML
  function ensureDefaultAdmin() {
    const users = getUsers();
    if (users.some(u => u.email === 'admin@nrispat.com')) return;

    const adminUser = {
      id: Date.now(),
      name: 'NR Ispat Admin',
      email: 'admin@nrispat.com',
      password: 'Admin@123',
      joined: new Date().toISOString(),
      role: 'admin',
      rights: {
        sales: true,
        accounts: true,
        users: true,
        schemes: true
      }
    };

    users.push(adminUser);
    localStorage.setItem('users.json', JSON.stringify(users, null, 2));
    console.log('Default admin created:', adminUser); // DEBUG
  }

  function loadCurrentUserAndApplyRights() {
    const user = getCurrentUser();
    if (!user) return;

    welcomeText.textContent = `Welcome, ${user.name} | Role: ${user.role}`;

    ['sales', 'accounts', 'users', 'schemes'].forEach(key => {
      const allowed = user.rights && user.rights[key];
      document
        .querySelectorAll(`[data-module="${key}"]`)
        .forEach(el => {
          if (allowed) el.classList.remove('disabled-module');
          else el.classList.add('disabled-module');
        });
    });
  }

  // if already logged in
  if (getCurrentUser()) {
    authContainer.classList.add('d-none');
    dashboard.classList.remove('d-none');
    loadCurrentUserAndApplyRights();
  }
});
