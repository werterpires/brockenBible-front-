import { Routes } from '@angular/router';
import { booksComponent } from './books/books.component';
import { VersionsComponent } from './versions/versions.component';
import { ThemesComponent } from './themes/themes.component';
import { ReaderComponent } from './reader/reader.component';
import { StudyComponent } from './study/study.component';

export const routes: Routes = [
  {
    path: '',
    component: ReaderComponent,
    title: 'BrokenBible - Workspace Exegético & Leitura',
  },
  {
    path: 'reader',
    component: ReaderComponent,
    title: 'BrokenBible - Leitura Bíblica & Análise',
  },
  {
    path: 'estudo',
    component: StudyComponent,
    title: 'BrokenBible - Estudo & Correlações',
  },
  {
    path: 'leitura',
    redirectTo: 'reader',
    pathMatch: 'full',
  },
  {
    path: 'livros',
    component: booksComponent,
    title: 'BrokenBible - Cânon & Livros',
  },
  {
    path: 'versoes',
    component: VersionsComponent,
    title: 'BrokenBible - Versões Textuais & Manuscritos',
  },
  {
    path: 'themes',
    component: ThemesComponent,
    title: 'BrokenBible - Temas Teológicos & Tópicos',
  },
  {
    path: '**',
    redirectTo: '',
    pathMatch: 'full',
  },
];
