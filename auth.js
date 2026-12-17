function loadUsers() {
return JSON.parse(localStorage.getItem('users')) || [];
}


// Save users to JSON
function saveUsers(users) {
localStorage.setItem('users', JSON.stringify(users));
}


// Registration handler
document.getElementById('regForm')?.addEventListener('submit', function(e) {
e.preventDefault();
let users = loadUsers();
const username = document.getElementById('regUser').value;
const password = document.getElementById('regPass').value;


if (users.some(u => u.username === username)) {
alert('Username already exists');
return;
}


users.push({ username, password });
saveUsers(users);
alert('Registration successful!');
});


// Login handler
document.getElementById('loginForm')?.addEventListener('submit', function(e) {
e.preventDefault();
let users = loadUsers();
const username = document.getElementById('loginUser').value;
const password = document.getElementById('loginPass').value;


const found = users.find(u => u.username === username && u.password === password);


if (found) {
alert('Login successful');
window.location.href = 'index.html';
} else {
alert('Invalid credentials');
}
});