import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable } from 'rxjs';

export interface User {
  id: number;
  username: string;
  password: string;
  email: string;
  firstName: string;
  lastName: string;
  createdAt: Date;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly STATIC_USERNAME = 'admin';
  private readonly STATIC_PASSWORD = 'admin123';
  private readonly AUTH_KEY = 'isAuthenticated';
  private readonly CURRENT_USER_KEY = 'currentUser';
  private readonly USERS_KEY = 'registeredUsers';
  
  private isAuthenticatedSubject = new BehaviorSubject<boolean>(this.isLoggedIn());
  public isAuthenticated$ = this.isAuthenticatedSubject.asObservable();

  constructor(private router: Router) {
    this.initializeDefaultUser();
  }

  private initializeDefaultUser() {
    const users = this.getStoredUsers();
    // Check if default admin user exists
    const adminExists = users.some(u => u.username === this.STATIC_USERNAME);
    if (!adminExists) {
      const defaultUser: User = {
        id: 1,
        username: this.STATIC_USERNAME,
        password: this.STATIC_PASSWORD,
        email: 'admin@taskmanagement.com',
        firstName: 'Admin',
        lastName: 'User',
        createdAt: new Date()
      };
      users.push(defaultUser);
      this.saveUsers(users);
    }
  }

  register(userData: { username: string; password: string; email: string; firstName: string; lastName: string }): { success: boolean; message: string } {
    const users = this.getStoredUsers();
    
    // Check if username already exists
    if (users.some(u => u.username === userData.username)) {
      return { success: false, message: 'Username already exists!' };
    }
    
    // Check if email already exists
    if (users.some(u => u.email === userData.email)) {
      return { success: false, message: 'Email already exists!' };
    }

    const newUser: User = {
      id: users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1,
      username: userData.username,
      password: userData.password,
      email: userData.email,
      firstName: userData.firstName,
      lastName: userData.lastName,
      createdAt: new Date()
    };

    users.push(newUser);
    this.saveUsers(users);
    
    return { success: true, message: 'Registration successful! Please login.' };
  }

  login(username: string, password: string): boolean {
    const users = this.getStoredUsers();
    const user = users.find(u => u.username === username && u.password === password);
    
    if (user) {
      localStorage.setItem(this.AUTH_KEY, 'true');
      localStorage.setItem(this.CURRENT_USER_KEY, JSON.stringify(user));
      this.isAuthenticatedSubject.next(true);
      return true;
    }
    
    // Fallback to default admin credentials
    if (username === this.STATIC_USERNAME && password === this.STATIC_PASSWORD) {
      localStorage.setItem(this.AUTH_KEY, 'true');
      this.isAuthenticatedSubject.next(true);
      return true;
    }
    
    return false;
  }

  logout(): void {
    localStorage.removeItem(this.AUTH_KEY);
    localStorage.removeItem(this.CURRENT_USER_KEY);
    this.isAuthenticatedSubject.next(false);
    this.router.navigate(['/login']);
  }

  isLoggedIn(): boolean {
    return localStorage.getItem(this.AUTH_KEY) === 'true';
  }

  getCurrentUser(): User | null {
    const userStr = localStorage.getItem(this.CURRENT_USER_KEY);
    return userStr ? JSON.parse(userStr) : null;
  }

  getAuthStatus(): Observable<boolean> {
    return this.isAuthenticated$;
  }

  private getStoredUsers(): User[] {
    const usersStr = localStorage.getItem(this.USERS_KEY);
    return usersStr ? JSON.parse(usersStr) : [];
  }

  private saveUsers(users: User[]): void {
    localStorage.setItem(this.USERS_KEY, JSON.stringify(users));
  }
}
