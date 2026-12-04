import { supabase } from "../../lib/supabase.js"
// Register new user
export async function registerUser(email, password) {
	return supabase.auth.signUp({ email, password });
}

// Login user
export async function login(email, password) {
	return supabase.auth.signInWithPassword({ email, password });
}

// Logout user
export async function logout() {
	return supabase.auth.signOut();
}

// Delete user using Supabase foreign key cascade
export async function deleteUser() {
	const { error } = await supabase.rpc("delete_user");

	if (error) return { error };

	return supabase.auth.signOut({ scope: "local" });
}
