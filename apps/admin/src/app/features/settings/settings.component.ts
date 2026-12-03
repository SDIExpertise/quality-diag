import { Component } from '@angular/core'
import { CommonModule } from '@angular/common'
import { LucideAngularModule, Settings } from 'lucide-angular'

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <h2 class="page-title">Paramètres</h2>
          <p class="page-sub">Configuration de l'application</p>
        </div>
      </div>

      <div class="settings-card">
        <div class="settings-placeholder">
          <lucide-angular [img]="SettingsIcon" size="40" color="#9ca3af"></lucide-angular>
          <p>Section en cours de développement</p>
        </div>
      </div>
    </div>
  `,
  styleUrl: './settings.component.scss'
})
export class SettingsComponent {
  SettingsIcon = Settings
}
