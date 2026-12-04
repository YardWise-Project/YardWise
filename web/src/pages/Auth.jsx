// Functions for user handling
import { registerUser, login, logout, deleteUser } from "../services/auth";

export default function Auth() {
  return (
    <main style={{ padding: '40px', textAlign: 'center' }}>
      <h1>YardWise</h1>
      <h2>Authentication</h2>
      <p>Login and registration will be implemented here.</p>
    </main>
  );
}
