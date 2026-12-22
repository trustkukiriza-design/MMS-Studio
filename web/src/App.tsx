import { FormEvent, useEffect, useMemo, useState } from "react";
import { App as CapacitorApp } from "@capacitor/app";
import { Browser } from "@capacitor/browser";
import type { Session, User } from "@supabase/supabase-js";
import { LEGAL_VERSION, supabase } from "./lib/supabase";
import { authRedirectUrl, NATIVE_AUTH_CALLBACK } from "./lib/native";
import IntegrationsPage from "./components/IntegrationsPage";
