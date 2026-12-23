const About = () => (
  <main className="container about">
    <div className="page-title">
      <h1>About the Developers</h1>
      <p>CSSE4103 Project: BagBazaar</p>
    </div>

    <section>
      <h2>Team and roles</h2>
      <table className="manage-table">
        <thead>
          <tr><th>Name</th><th>Role</th><th>Modules owned</th></tr>
        </thead>
        <tbody>
          <tr>
            <td>Ruaa AL-Zakwani</td>
            <td>Full-stack (Core Setup &amp; Products)</td>
            <td>Initial project setup, Product listing &amp; sort UI, Product MongoDB model &amp; CRUD routes</td>
          </tr>
          <tr>
            <td>Safa AL-Tamtami</td>
            <td>Full-stack (Checkout, Cart, Orders &amp; Database)</td>
            <td>CartSlice refactoring, Checkout UI &amp; customer info, Order MongoDB schema &amp; validation (email/phone), App.css styling</td>
          </tr>
        </tbody>
      </table>
    </section>

    <section>
      <h2>AI tools used</h2>
      <table className="manage-table">
        <thead>
          <tr><th>Tool</th><th>Purpose</th><th>Used by</th></tr>
        </thead>
        <tbody>
          <tr>
            <td>Claude</td>
            <td>Drafting the server validation, order logic and seed script</td>
            <td>Ruaa &amp; Safa</td>
          </tr>
          <tr>
            <td>ChatGPT</td>
            <td>Explaining Redux slices and debugging a specific error</td>
            <td>Ruaa &amp; Safa</td>
          </tr>
        </tbody>
      </table>
    </section>

    <section>
      <h2>External references</h2>
      <ul>
        <li>React, Redux Toolkit, Express and Mongoose documentation</li>
        <li>MongoDB Atlas documentation</li>
        <li>Browser Geolocation API (MDN)</li>
        <li>Images from Unsplash</li>
      </ul>
    </section>
  </main>
);
export default About;