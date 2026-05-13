import { Injectable } from '@angular/core';

import { UserProfile } from '../../models/user-profile.model';
import {
  ProfileActivityEntry,
  ProfileStoredExtras,
} from '../../models/profile-local-state.model';

@Injectable({ providedIn: 'root' })
export class ProfileLocalStateService {
  readAvatar(uid: string): string | null {
    return this.readStoredJson<string>(this.avatarStorageKey(uid));
  }

  saveAvatar(uid: string, photoUrl: string): void {
    this.writeStoredJson(this.avatarStorageKey(uid), photoUrl);
  }

  readExtras(uid: string): ProfileStoredExtras | null {
    return this.readStoredJson<ProfileStoredExtras>(this.profileExtrasKey(uid));
  }

  saveExtras(uid: string, extras: ProfileStoredExtras): void {
    this.writeStoredJson(this.profileExtrasKey(uid), extras);
  }

  readPreferences(uid: string): UserProfile['preferences'] | null {
    return this.readStoredJson<UserProfile['preferences']>(
      this.preferencesStorageKey(uid),
    );
  }

  savePreferences(uid: string, preferences: UserProfile['preferences']): void {
    this.writeStoredJson(this.preferencesStorageKey(uid), preferences);
  }

  readActivity(uid: string): ProfileActivityEntry[] {
    const stored = this.readStoredJson<
      Array<{ text: string; at: string; tone: ProfileActivityEntry['tone'] }>
    >(this.activityStorageKey(uid));

    if (!stored?.length) {
      return [
        {
          text: 'Welcome - profile activity will appear here.',
          at: new Date(),
          tone: 'review',
        },
      ];
    }

    return stored
      .map((entry) => ({
        text: entry.text,
        at: new Date(entry.at),
        tone: entry.tone,
      }))
      .filter((entry) => !Number.isNaN(entry.at.getTime()));
  }

  pushActivity(
    uid: string,
    text: string,
    tone: ProfileActivityEntry['tone'],
  ): ProfileActivityEntry[] {
    const next = [
      { text, at: new Date(), tone },
      ...this.readActivity(uid),
    ].slice(0, 10);
    this.writeStoredJson(
      this.activityStorageKey(uid),
      next.map((entry) => ({
        ...entry,
        at: entry.at.toISOString(),
      })),
    );
    return next;
  }

  readFileAsDataUrl(
    file: File,
    onProgress?: (percent: number) => void,
  ): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onprogress = (event) => {
        if (!event.lengthComputable || !onProgress) {
          return;
        }
        onProgress(Math.round((event.loaded / event.total) * 100));
      };

      reader.onerror = () =>
        reject(new Error('Could not read the selected image.'));
      reader.onload = () => {
        if (typeof reader.result !== 'string') {
          reject(new Error('Could not read the selected image.'));
          return;
        }
        resolve(reader.result);
      };

      reader.readAsDataURL(file);
    });
  }

  private avatarStorageKey(uid: string): string {
    return `bookcloud.profile.avatar:${uid}`;
  }

  private profileExtrasKey(uid: string): string {
    return `bookcloud.profile.extras:${uid}`;
  }

  private preferencesStorageKey(uid: string): string {
    return `bookcloud.profile.preferences:${uid}`;
  }

  private activityStorageKey(uid: string): string {
    return `bookcloud.profile.activity:${uid}`;
  }

  private readStoredJson<T>(key: string): T | null {
    if (typeof localStorage === 'undefined') {
      return null;
    }

    const raw = localStorage.getItem(key);
    if (!raw) {
      return null;
    }

    try {
      return JSON.parse(raw) as T;
    } catch {
      localStorage.removeItem(key);
      return null;
    }
  }

  private writeStoredJson(key: string, value: unknown): void {
    if (typeof localStorage === 'undefined') {
      return;
    }

    localStorage.setItem(key, JSON.stringify(value));
  }
}
