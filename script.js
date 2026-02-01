/* script.js - Train Ticket Management */

// Constants
const ADMIN_USER = "admin";
const ADMIN_PASS = "Admin@123";

// Helpers
function getUsers() {
  return JSON.parse(localStorage.getItem("users") || "[]");
}
function saveUsers(users) {
  localStorage.setItem("users", JSON.stringify(users));
}
function getTrains() {
  return JSON.parse(localStorage.getItem("trains") || "[]");
}
function saveTrains(trains) {
  localStorage.setItem("trains", JSON.stringify(trains));
}
function getCurrentUser() {
  return JSON.parse(localStorage.getItem("currentUser"));
}

// DOM Ready
document.addEventListener("DOMContentLoaded", () => {
  const regForm = document.getElementById("registerForm");
  const loginForm = document.getElementById("loginForm");
  const adminLoginForm = document.getElementById("adminLoginForm");
  const portalContainer = document.getElementById("portalContainer");

  // Registration
  if (regForm) {
    regForm.addEventListener("submit", e => {
      e.preventDefault();
      const username = document.getElementById("regUsername").value.trim();
      const password = document.getElementById("regPassword").value;
      const confirmPassword = document.getElementById("regConfirmPassword").value;
      const email = document.getElementById("regEmail").value.trim();
      const mobile = document.getElementById("regMobile").value.trim();
      const adhara = document.getElementById("regAdhara").value.trim();

      if (!/^[A-Za-z]{6,}$/.test(username)) return alert("Username must be at least 6 letters (A-Z).");
      if (!/(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*]).{8,}/.test(password)) return alert("Password must be at least 8 chars and include an uppercase, a number and a special char.");
      if (password !== confirmPassword) return alert("Passwords do not match.");
      if (!/\S+@\S+\.\S+/.test(email)) return alert("Invalid email.");
      if (!/^\d{10}$/.test(mobile)) return alert("Mobile must be 10 digits.");
      if (!adhara) return alert("Adhara number is required.");

      const users = getUsers();
      if (users.find(u => u.username === username)) return alert("User already exists.");

      users.push({username, password, email, mobile, adhara, tickets: []});
      saveUsers(users);
      alert("Registration successful!");
      window.location.href = "login.html";
    });
  }

  // Login
  if (loginForm) {
    loginForm.addEventListener("submit", e => {
      e.preventDefault();
      const username = document.getElementById("loginUsername").value.trim();
      const password = document.getElementById("loginPassword").value;

      if (username === ADMIN_USER && password === ADMIN_PASS) {
        localStorage.setItem("currentUser", JSON.stringify({username: ADMIN_USER, role: "admin"}));
        window.location.href = "admin.html";
        return;
      }

      const users = getUsers();
      const user = users.find(u => u.username === username && u.password === password);
      if (!user) return alert("Invalid credentials.");

      localStorage.setItem("currentUser", JSON.stringify({username: user.username, role: "customer"}));
      window.location.href = "customer.html";
    });
  }

  // Admin Login (separate page)
  if (adminLoginForm) {
    adminLoginForm.addEventListener('submit', e => {
      e.preventDefault();
      const username = document.getElementById('adminUsername').value.trim();
      const password = document.getElementById('adminPassword').value;
      if (username === ADMIN_USER && password === ADMIN_PASS) {
        localStorage.setItem('currentUser', JSON.stringify({username: ADMIN_USER, role: 'admin'}));
        window.location.href = 'admin.html';
      } else {
        alert('Invalid admin credentials.');
      }
    });
  }

  // Portal (legacy portal.html)
  if (portalContainer) {
    const currentUser = getCurrentUser();
    if (!currentUser) {
      window.location.href = "login.html";
      return;
    }

    if (currentUser.role === "admin") {
      portalContainer.innerHTML = `
        <h2>Admin Portal</h2>
        <nav>
          <button onclick="showAdminHome()">Home</button>
          <button onclick="showRegisterTrain()">Register Train</button>
          <button onclick="showTrains()">View Trains</button>
          <button onclick="showAllBookings()">View Bookings</button>
          <button onclick="showAdminProfile()">Profile</button>
          <button onclick="logout(event)">Logout</button>
        </nav>
        <div id="adminContent"></div>
      `;
      showAdminHome();
    } else {
      portalContainer.innerHTML = `
        <h2>Customer Portal</h2>
        <nav>
          <button onclick="showCustomerHome()">Home</button>
          <button onclick="showBookTicket()">Book Ticket</button>
          <button onclick="showViewTickets()">View Tickets</button>
          <button onclick="showUpdateDetails()">Update Details</button>
          <button onclick="logout(event)">Logout</button>
        </nav>
        <div id="customerContent"></div>
      `;
      showCustomerHome();
    }
  }

  // Page-based portals (admin.html / customer.html)
  const customerContent = document.getElementById("customerContent");
  if (customerContent) {
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.role !== "customer") {
      window.location.href = "login.html";
      return;
    }
    // route by hash
    switch (location.hash) {
      case "#book": showBookTicket(); break;
      case "#tickets": showViewTickets(); break;
      case "#update": showUpdateDetails(); break;
      default: showCustomerHome();
    }
  }

  const adminContent = document.getElementById("adminContent");
  if (adminContent) {
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.role !== "admin") {
      window.location.href = "login.html";
      return;
    }
    switch (location.hash) {
      case "#register": showRegisterTrain(); break;
      case "#trains": showTrains(); break;
      case "#bookings": showAllBookings(); break;
      case "#users": showAllUsers(); break;
      case "#profile": showAdminProfile(); break;
      default: showAdminHome();
    }
  }

  // handle hash changes while on a page
  window.addEventListener('hashchange', () => {
    const c = document.getElementById("customerContent");
    if (c) {
      switch (location.hash) {
        case "#book": showBookTicket(); break;
        case "#tickets": showViewTickets(); break;
        case "#update": showUpdateDetails(); break;
        default: showCustomerHome();
      }
    }
    const a = document.getElementById("adminContent");
    if (a) {
      switch (location.hash) {
        case "#register": showRegisterTrain(); break;
        case "#trains": showTrains(); break;
        case "#bookings": showAllBookings(); break;
        case "#users": showAllUsers(); break;
        case "#profile": showAdminProfile(); break;
        default: showAdminHome();
      }
    }
  });
});

// Logout (with confirmation)
function logout(e) {
  if (e && e.preventDefault) e.preventDefault();
  const ok = confirm('Are you sure you want to logout?');
  if (!ok) return;
  localStorage.removeItem("currentUser");
  window.location.href = "login.html";
}

// ---------------- Customer ----------------
function showCustomerHome() {
  document.getElementById("customerContent").innerHTML = `
    <h3>Customer Dashboard</h3>
    <div class="aggregate-section">
      <p>Monthly Tickets Booked</p>
      <img src="https://copilot.microsoft.com/th/id/BCO.8dd8d950-6e65-4547-b371-7f11d166a2ee.png" class="chart-img">
      <p>Sales Done Per Quarter</p>
      <img src="https://copilot.microsoft.com/th/id/BCO.449dd503-607a-4078-8b1e-5f995f7d41ca.png" class="chart-img">
    </div>
  `;
}

function showBookTicket() {
  const currentUser = getCurrentUser();
  const users = getUsers();
  const user = users.find(u => u.username === currentUser.username);

  const trains = getTrains();
  let trainOptions = "";
  if (trains.length === 0) trainOptions = `<p>No trains registered. Contact admin.</p>`;
  else {
    trainOptions = `<select id="selectTrain" onchange="populateClasses(this.value)">` + trains.map(t => `<option value="${t.number}">${t.number} - ${t.name} (${t.from} → ${t.to})</option>`).join("") + `</select>`;
  }

  document.getElementById("customerContent").innerHTML = `
    <h3>Book Ticket</h3>
    <label>Name</label>
    <input type="text" id="ticketName" value="${user.username}" readonly>
    <label>Mobile</label>
    <input type="text" id="ticketMobile" value="${user.mobile}">
    <label>Age</label>
    <input type="number" id="ticketAge" min="1" max="120">
    <label>Date</label>
    <input type="date" id="ticketDate">
    <label>Select Train</label>
    ${trainOptions}
    <div id="classSection" style="margin-top:8px"></div>
    <label>Number of tickets</label>
    <input type="number" id="ticketCount" placeholder="Number of tickets" min="1">
    <button onclick="prepareBooking()">Proceed to Confirmation</button>
  `;

  // if trains exist, populate classes for first train
  if (trains.length > 0) populateClasses(trains[0].number);
}

// prepare booking and navigate to confirmation page (pending)
function prepareBooking() {
  const currentUser = getCurrentUser();
  if (!currentUser || currentUser.role !== "customer") return alert('Please login as customer.');

  const name = document.getElementById('ticketName').value.trim();
  const mobile = document.getElementById('ticketMobile').value.trim();
  const age = parseInt(document.getElementById('ticketAge').value, 10);
  const date = document.getElementById('ticketDate').value;
  const trainNumber = document.getElementById('selectTrain') && document.getElementById('selectTrain').value;
  const category = document.getElementById('selectClass') && document.getElementById('selectClass').value;
  const count = parseInt(document.getElementById('ticketCount').value, 10);

  if (!name) return alert('Name required.');
  if (!/^\d{10}$/.test(mobile)) return alert('Mobile must be 10 digits.');
  if (!age || age < 1) return alert('Enter valid age.');
  if (!date) return alert('Select a travel date.');
  if (!trainNumber) return alert('Select a train.');
  if (!category) return alert('Select class/category.');
  if (!count || count < 1) return alert('Enter valid ticket count.');

  const trains = getTrains();
  const train = trains.find(t => t.number === trainNumber);
  if (!train) return alert('Selected train not found.');
  const classInfo = train.classes && train.classes.find(c => c.name === category);
  if (!classInfo) return alert('Selected class not found.');
  if (classInfo.seats < count) return alert('Not enough seats available in selected class.');

  const pending = {
    id: Date.now(),
    user: currentUser.username,
    name, mobile, age, date,
    trainNumber: train.number,
    trainName: train.name,
    from: train.from,
    to: train.to,
    category: category,
    count,
    pricePerTicket: classInfo.price,
    totalPrice: classInfo.price * count,
    createdAt: new Date().toISOString()
  };

  localStorage.setItem('pendingBooking', JSON.stringify(pending));
  window.location.href = 'booking_confirmation.html';
}

function showViewTickets() {
  const currentUser = getCurrentUser();
  if (!currentUser) return;
  const users = getUsers();
  const user = users.find(u => u.username === currentUser.username);

  let html = `<h3>Your Tickets</h3>`;
  if (!user.tickets || user.tickets.length === 0) html += `<p>No tickets booked yet.</p>`;
  else {
    html += `<table><tr><th>ID</th><th>Train</th><th>Class</th><th>Date</th><th>Boarding</th><th>Destination</th><th>Count</th><th>Price</th><th>Booked At</th><th>Cancel</th></tr>`;
    user.tickets.forEach(ticket => {
      html += `<tr>
        <td>${ticket.id}</td>
        <td>${ticket.trainNumber} - ${ticket.trainName}</td>
        <td>${ticket.category || ''}</td>
        <td>${ticket.date || ''}</td>
        <td>${ticket.from}</td>
        <td>${ticket.to}</td>
        <td>${ticket.count}</td>
        <td>₹${ticket.totalPrice || (ticket.pricePerTicket * ticket.count)}</td>
        <td>${new Date(ticket.createdAt).toLocaleString()}</td>
        <td><button onclick="cancelTicket(${ticket.id})">Cancel</button></td>
      </tr>`;
    });
    html += `</table>`;
  }
  document.getElementById("customerContent").innerHTML = html;
}

function cancelTicket(id) {
  if (!confirm("Are you sure you want to cancel this ticket?")) return;
  const currentUser = getCurrentUser();
  const users = getUsers();
  const user = users.find(u => u.username === currentUser.username);
  const ticket = user.tickets.find(t => t.id === id);
  if (!ticket) return alert('Ticket not found.');

  // restore seats in specific class
  const trains = getTrains();
  const train = trains.find(t => t.number === ticket.trainNumber);
  if (train && train.classes) {
    const cls = train.classes.find(c => c.name === ticket.category);
    if (cls) { cls.seats += ticket.count; saveTrains(trains); }
  }

  user.tickets = user.tickets.filter(t => t.id !== id);
  saveUsers(users);
  showViewTickets();
}

function showUpdateDetails() {
  const currentUser = getCurrentUser();
  const users = getUsers();
  const user = users.find(u => u.username === currentUser.username);

  document.getElementById("customerContent").innerHTML = `
    <h3>Update Details</h3>
    <input type="email" id="updateEmail" value="${user.email}">
    <input type="text" id="updateMobile" value="${user.mobile}">
    <input type="text" id="updateAdhara" value="${user.adhara}">
    <button onclick="updateDetails()">Update</button>
  `;
}

function updateDetails() {
  const email = document.getElementById("updateEmail").value;
  const mobile = document.getElementById("updateMobile").value;
  const adhara = document.getElementById("updateAdhara").value;
  const currentUser = getCurrentUser();
  const users = getUsers();
  const user = users.find(u => u.username === currentUser.username);

  if (!/\S+@\S+\.\S+/.test(email)) return alert('Invalid email.');
  if (!/^\d{10}$/.test(mobile)) return alert('Mobile must be 10 digits.');

  user.email = email;
  user.mobile = mobile;
  user.adhara = adhara;
  saveUsers(users);
  alert("Details updated!");
  showCustomerHome();
}

// ---------------- Booking helpers ----------------

function populateClasses(trainNumber) {
  const trains = getTrains();
  const train = trains.find(t => t.number === trainNumber);
  const section = document.getElementById('classSection');
  if (!train || !section) return;
  const classes = train.classes || [];
  if (classes.length === 0) {
    section.innerHTML = `<p>No classes available for this train.</p>`;
    return;
  }
  let html = `<label>Class/Category</label><select id="selectClass" onchange="updateAvailable()">` + classes.map(c => `<option value="${c.name}">${c.name} - Seats: ${c.seats} - ₹${c.price}</option>`).join('') + `</select>`;
  html += `<p id="availableInfo"></p>`;
  section.innerHTML = html;
  updateAvailable();
}

function updateAvailable() {
  const trainNumber = document.getElementById('selectTrain') && document.getElementById('selectTrain').value;
  const className = document.getElementById('selectClass') && document.getElementById('selectClass').value;
  const info = document.getElementById('availableInfo');
  if (!trainNumber || !className || !info) return;
  const trains = getTrains();
  const train = trains.find(t => t.number === trainNumber);
  const cls = train && train.classes && train.classes.find(c => c.name === className);
  if (!cls) return info.textContent = '';
  info.textContent = `Available seats in ${className}: ${cls.seats} | Price per ticket: ₹${cls.price}`;
  const cnt = document.getElementById('ticketCount');
  if (cnt) cnt.max = cls.seats;
}

// booking confirmation page handlers
function loadPendingBooking() {
  const pending = JSON.parse(localStorage.getItem('pendingBooking') || 'null');
  return pending;
}

function confirmPendingBooking() {
  const pending = loadPendingBooking();
  if (!pending) return alert('No pending booking found.');

  // check availability again and commit
  const trains = getTrains();
  const train = trains.find(t => t.number === pending.trainNumber);
  if (!train) return alert('Train not found.');
  const cls = train.classes && train.classes.find(c => c.name === pending.category);
  if (!cls) return alert('Class not found.');
  if (cls.seats < pending.count) return alert('Not enough seats available anymore.');

  // deduct seats
  cls.seats -= pending.count;
  train.seats -= pending.count;
  saveTrains(trains);

  // add ticket to user
  const users = getUsers();
  const user = users.find(u => u.username === pending.user);
  if (!user) return alert('User not found.');
  user.tickets = user.tickets || [];
  user.tickets.push(pending);
  saveUsers(users);

  localStorage.removeItem('pendingBooking');
  alert('Booking confirmed!');
  window.location.href = 'customer.html#tickets';
}

function cancelPendingBooking() {
  if (!confirm('Discard pending booking and go back?')) return;
  localStorage.removeItem('pendingBooking');
  window.location.href = 'customer.html#book';
}

// ---------------- Admin ----------------
function showAdminHome() {
  const trains = getTrains();
  const users = getUsers();
  let totalBooked = 0;
  users.forEach(u => { if (u.tickets) u.tickets.forEach(t => totalBooked += Number(t.count)); });

  document.getElementById("adminContent").innerHTML = `
    <h3>Admin Dashboard</h3>
    <div class="aggregate-section">
      <p>Total Registered Users: <strong>${users.length}</strong></p>
      <p>Total Trains: <strong>${trains.length}</strong></p>
      <p>Total Tickets Booked: <strong>${totalBooked}</strong></p>
      <div class="charts">
        <img src="https://copilot.microsoft.com/th/id/BCO.8dd8d950-6e65-4547-b371-7f11d166a2ee.png" class="chart-img">
        <img src="https://copilot.microsoft.com/th/id/BCO.449dd503-607a-4078-8b1e-5f995f7d41ca.png" class="chart-img">
      </div>
    </div>
  `;
}

function showRegisterTrain() {
  document.getElementById("adminContent").innerHTML = `
    <h3>Register New Train</h3>
    <input type="text" id="trainNumber" placeholder="Train Number (unique)">
    <input type="text" id="trainName" placeholder="Train Name">
    <input type="text" id="trainFrom" placeholder="From">
    <input type="text" id="trainTo" placeholder="To">
    <p>Enter classes (one per line): format <code>ClassName:Seats:Price</code> e.g. <code>1A:5:1200</code></p>
    <textarea id="trainClasses" placeholder="1A:5:1200\n2A:10:800\nSleeper:50:300" rows="4" style="width:100%"></textarea>
    <button onclick="addTrain()">Add Train</button>
  `;
}

function addTrain() {
  const number = document.getElementById("trainNumber").value.trim();
  const name = document.getElementById("trainName").value.trim();
  const from = document.getElementById("trainFrom").value.trim();
  const to = document.getElementById("trainTo").value.trim();
  const classesText = document.getElementById("trainClasses").value.trim();

  if (!number || !name || !from || !to || !classesText) return alert('Please fill all train details and classes.');

  // parse classes
  const classes = [];
  let totalSeats = 0;
  classesText.split('\n').forEach(line => {
    const parts = line.trim().split(':');
    if (parts.length >= 3) {
      const cname = parts[0].trim();
      const cseats = parseInt(parts[1].trim(), 10) || 0;
      const cprice = parseFloat(parts[2].trim()) || 0;
      classes.push({name: cname, seats: cseats, price: cprice});
      totalSeats += cseats;
    }
  });

  if (classes.length === 0) return alert('Provide at least one valid class line.');

  const trains = getTrains();
  if (trains.find(t => t.number === number)) return alert('Train with this number already exists.');

  trains.push({number, name, from, to, seats: totalSeats, classes});
  saveTrains(trains);
  alert('Train added successfully.');
  showTrains();
}

function showTrains() {
  const trains = getTrains();
  let html = `<h3>Registered Trains</h3>`;
  if (trains.length === 0) html += `<p>No trains registered.</p>`;
  else {
    html += `<table><tr><th>Number</th><th>Name</th><th>From</th><th>To</th><th>Seats</th><th>Classes</th><th>Action</th></tr>`;
    trains.forEach(t => {
      const classesText = (t.classes || []).map(c => `${c.name}(${c.seats}) ₹${c.price}`).join(', ');
      html += `<tr>
        <td>${t.number}</td>
        <td>${t.name}</td>
        <td>${t.from}</td>
        <td>${t.to}</td>
        <td>${t.seats}</td>
        <td>${classesText}</td>
        <td><button onclick="removeTrain('${t.number}')">Remove</button></td>
      </tr>`;
    });
    html += `</table>`;
  }
  document.getElementById("adminContent").innerHTML = html;
}

function removeTrain(number) {
  if (!confirm('Remove train ' + number + ' ?')) return;
  let trains = getTrains();
  trains = trains.filter(t => t.number !== number);
  saveTrains(trains);
  alert('Train removed.');
  showTrains();
}

function showAllBookings() {
  const users = getUsers();
  let html = `<h3>All Bookings</h3>`;
  const bookings = [];
  users.forEach(u => { if (u.tickets) u.tickets.forEach(t => bookings.push({user: u.username, ...t})); });

  if (bookings.length === 0) html += `<p>No bookings found.</p>`;
  else {
    html += `<table><tr><th>Ticket ID</th><th>User</th><th>Train</th><th>Count</th><th>Booked At</th><th>Action</th></tr>`;
    bookings.forEach(b => {
      html += `<tr>
        <td>${b.id}</td>
        <td>${b.user}</td>
        <td>${b.trainNumber} - ${b.trainName}</td>
        <td>${b.count}</td>
        <td>${new Date(b.createdAt).toLocaleString()}</td>
        <td><button onclick="cancelTicketAdmin('${b.user}', ${b.id})">Cancel</button></td>
      </tr>`;
    });
    html += `</table>`;
  }

  document.getElementById("adminContent").innerHTML = html;
}

function cancelTicketAdmin(username, id) {
  if (!confirm('Cancel ticket ' + id + ' for user ' + username + ' ?')) return;
  const users = getUsers();
  const user = users.find(u => u.username === username);
  if (!user) return alert('User not found.');
  const ticket = user.tickets.find(t => t.id === id);
  if (!ticket) return alert('Ticket not found.');

  // restore seats
  const trains = getTrains();
  const train = trains.find(t => t.number === ticket.trainNumber);
  if (train) { train.seats += ticket.count; saveTrains(trains); }

  user.tickets = user.tickets.filter(t => t.id !== id);
  saveUsers(users);
  alert('Ticket cancelled.');
  showAllBookings();
}

function showAdminProfile() {
  const currentUser = getCurrentUser();
  document.getElementById("adminContent").innerHTML = `
    <h3>Admin Profile</h3>
    <p>Username: <strong>${currentUser.username}</strong></p>
    <p>Role: <strong>${currentUser.role}</strong></p>
    <button onclick="showAllUsers()">View Users</button>
  `;
}

function showAllUsers() {
  const users = getUsers();
  let html = `<h3>All Users</h3>`;
  if (users.length === 0) html += `<p>No users registered.</p>`;
  else {
    html += `<table><tr><th>Username</th><th>Email</th><th>Mobile</th><th>Adhara</th><th>Tickets</th><th>Action</th></tr>`;
    users.forEach(u => {
      html += `<tr>
        <td>${u.username}</td>
        <td>${u.email}</td>
        <td>${u.mobile}</td>
        <td>${u.adhara}</td>
        <td>${(u.tickets || []).length}</td>
        <td><button onclick="removeUser('${u.username}')">Remove</button></td>
      </tr>`;
    });
    html += `</table>`;
  }
  document.getElementById("adminContent").innerHTML = html;
}

function removeUser(username) {
  if (!confirm('Remove user ' + username + ' ?')) return;
  let users = getUsers();
  users = users.filter(u => u.username !== username);
  saveUsers(users);
  alert('User removed.');
  showAllUsers();
}

// End of file
 