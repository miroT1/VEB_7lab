// this file is generated — do not edit it

import '@sveltejs/kit';
import './env.js';

declare module "$app/types" {
	export interface AppTypes {
		PageRouteId(): "/" | "/api/rag" | "/audit" | "/csv" | "/login" | "/profile" | "/rag" | "/register" | "/students/new" | "/students/[id]" | "/students/[id]/edit";
		EndpointRouteId(): "/api/rag/[...path]" | "/api/student-csv/[operation]" | "/api/[...path]";
		RouteId(): "/" | "/api/rag" | "/api/rag/[...path]" | "/api/student-csv/[operation]" | "/api/[...path]" | "/audit" | "/csv" | "/login" | "/profile" | "/rag" | "/register" | "/students/new" | "/students/[id]" | "/students/[id]/edit";
		RouteParams(): {
			"/api/rag/[...path]": { path: string };
			"/api/student-csv/[operation]": { operation: string };
			"/api/[...path]": { path: string };
			"/students/[id]": { id: string };
			"/students/[id]/edit": { id: string }
		};
		LayoutParams(): {
			"/": { path?: string | undefined; operation?: string | undefined; id?: string | undefined }
		};
		Path(): "" | "api/rag" | `api/rag/${string}` & {} | `api/rag` & {} | `api/student-csv/${string}` & {} | `api/${string}` & {} | `api` & {} | "audit" | "csv" | "login" | "profile" | "rag" | "register" | "students/new" | `students/${string}` & {} | `students/${string}/edit` & {};
		ResolvedPathname(): `${"/" | `/${string}/`}${ReturnType<AppTypes['Path']>}`;
		AssetPath(): "robots.txt";
	}
}

declare module "svelte/elements" {
	export interface HTMLAttributes<T> {
		'data-sveltekit-preload-code'?:
			| true
			| false
			| ''
			| 'eager'
			| 'viewport'
			| 'hover'
			| 'tap'
			| undefined
			| null;
		'data-sveltekit-preload-data'?: true | false | '' | 'hover' | 'tap' | undefined | null;
		'data-sveltekit-reload'?: true | false | '' | undefined | null;
		'data-sveltekit-replacestate'?: true | false | '' | undefined | null;
		'data-sveltekit-reset'?: true | false | '' | undefined | null;
	}
}