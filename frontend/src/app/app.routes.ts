import { Routes } from '@angular/router';
import { AuthGuard, AdminGuard } from './guards/auth.guard';
import { LoginComponent } from './pages/login/login.component';
import { RegisterComponent } from './pages/register/register.component';
import { FeedComponent } from './pages/feed/feed.component';
import { PostDetailsComponent } from './pages/post-details/post-details.component';
import { CreatePostComponent } from './pages/create-post/create-post.component';
import { EditPostComponent } from './pages/edit-post/edit-post.component';
import { ProfileComponent } from './pages/profile/profile.component';
import { AdminModerationComponent } from './pages/admin-moderation/admin-moderation.component';

export const routes: Routes = [
  // { path: '', pathMatch: 'full', redirectTo: 'feed' },
  { path: '', component: LoginComponent, data: { animation: 'Login' } },
  { path: 'register', component: RegisterComponent, data: { animation: 'Register' } },
  { path: 'feed', component: FeedComponent, data: { animation: 'Feed' } },
  { path: 'posts/:id', component: PostDetailsComponent, data: { animation: 'Post' } },
  { path: 'posts/:id/edit', component: EditPostComponent, canActivate: [AuthGuard], data: { animation: 'EditPost' } },
  { path: 'create', component: CreatePostComponent, canActivate: [AuthGuard], data: { animation: 'Create' } },
  { path: 'profile', component: ProfileComponent, canActivate: [AuthGuard], data: { animation: 'Profile' } },
  { path: 'admin', component: AdminModerationComponent, canActivate: [AuthGuard, AdminGuard], data: { animation: 'Admin' } },
  { path: '**', redirectTo: 'feed' },
];