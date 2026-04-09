const express = require("express");
const fs = require("fs");
const path = require("path");
const cookieParser = require("cookie-parser");

const app = express();
const PORT = 3000;
const DATA_FILE = path.join(__dirname, "employees.json");

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "public")));

function readEmployees() {
  try {
    const data = fs.readFileSync(DATA_FILE, "utf8");
    return JSON.parse(data || "[]");
  } catch (error) {
    return [];
  }
}

function writeEmployees(employees) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(employees, null, 2));
}

app.get("/", (req, res) => {
  const employees = readEmployees();
  const username = req.cookies.username || "Guest";
  res.render("index", { employees, username });
});

app.get("/add", (req, res) => {
  res.render("add");
});

app.post("/add", (req, res) => {
  const employees = readEmployees();
  const { name, position, department, salary } = req.body;

  const newEmployee = {
    id: Date.now().toString(),
    name,
    position,
    department,
    salary
  };

  employees.push(newEmployee);
  writeEmployees(employees);

  res.cookie("username", name, { maxAge: 600000 });
  res.redirect("/");
});

app.get("/edit/:id", (req, res) => {
  const employees = readEmployees();
  const employee = employees.find(emp => emp.id === req.params.id);

  if (!employee) {
    return res.status(404).send("Employee not found");
  }

  res.render("edit", { employee });
});

app.post("/edit/:id", (req, res) => {
  const employees = readEmployees();
  const { name, position, department, salary } = req.body;

  const employeeIndex = employees.findIndex(emp => emp.id === req.params.id);

  if (employeeIndex === -1) {
    return res.status(404).send("Employee not found");
  }

  employees[employeeIndex] = {
    ...employees[employeeIndex],
    name,
    position,
    department,
    salary
  };

  writeEmployees(employees);
  res.redirect("/");
});

app.post("/delete/:id", (req, res) => {
  let employees = readEmployees();
  employees = employees.filter(emp => emp.id !== req.params.id);
  writeEmployees(employees);
  res.redirect("/");
});

/* API ROUTES */

// Get all employees
app.get("/api/employees", (req, res) => {
  res.json(readEmployees());
});

// Get one employee
app.get("/api/employees/:id", (req, res) => {
  const employees = readEmployees();
  const employee = employees.find(emp => emp.id === req.params.id);

  if (!employee) {
    return res.status(404).json({ message: "Employee not found" });
  }

  res.json(employee);
});

// Create employee
app.post("/api/employees", (req, res) => {
  const employees = readEmployees();
  const { name, position, department, salary } = req.body;

  const newEmployee = {
    id: Date.now().toString(),
    name,
    position,
    department,
    salary
  };

  employees.push(newEmployee);
  writeEmployees(employees);

  res.status(201).json(newEmployee);
});

// Update employee
app.put("/api/employees/:id", (req, res) => {
  const employees = readEmployees();
  const employeeIndex = employees.findIndex(emp => emp.id === req.params.id);

  if (employeeIndex === -1) {
    return res.status(404).json({ message: "Employee not found" });
  }

  employees[employeeIndex] = {
    ...employees[employeeIndex],
    ...req.body
  };

  writeEmployees(employees);
  res.json(employees[employeeIndex]);
});

// Delete employee
app.delete("/api/employees/:id", (req, res) => {
  const employees = readEmployees();
  const filteredEmployees = employees.filter(emp => emp.id !== req.params.id);

  if (employees.length === filteredEmployees.length) {
    return res.status(404).json({ message: "Employee not found" });
  }

  writeEmployees(filteredEmployees);
  res.json({ message: "Employee deleted successfully" });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});