describe("Employee Management System", () => {
  it("loads the homepage", () => {
    cy.visit("/");
    cy.contains("Employee Management System");
  });

  it("adds a new employee", () => {
    cy.visit("/add");
    cy.get('input[name="name"]').type("John Doe");
    cy.get('input[name="position"]').type("Developer");
    cy.get('input[name="department"]').type("IT");
    cy.get('input[name="salary"]').type("60000");
    cy.contains("Save Employee").click();

    cy.contains("John Doe");
    cy.contains("Developer");
  });

  it("edits an employee", () => {
    cy.visit("/");
    cy.contains("Edit").first().click();

    cy.get('input[name="name"]').clear().type("John Smith");
    cy.contains("Update Employee").click();

    cy.contains("John Smith");
  });

  it("deletes an employee", () => {
    cy.visit("/");
    cy.contains("Delete").first().click();
  });
});