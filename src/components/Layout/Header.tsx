@@ .. @@
 import React from 'react';
 import { Link, useNavigate } from 'react-router-dom';
 import { Building2, User, LogOut, Settings } from 'lucide-react';
 import { supabase } from '../../lib/supabase';
 import { useAuth } from '../../hooks/useAuth';
+import { SubscriptionStatus } from '../subscription/SubscriptionStatus';
 
 export function Header() {
   const { user, profile } = useAuth();
 }
@@ .. @@
           <div className="flex items-center space-x-4">
             <span className="text-sm text-gray-700">
               Olá, {profile?.nome || user?.email}
             </span>
+            <SubscriptionStatus />
             <div className="relative">
               <button
                 onClick={() => setShowDropdown(!showDropdown)}
                 className="flex items-center space-x-2 text-gray-700 hover:text-gray-900 focus:outline-none"
               >
                 <User className="h-5 w-5" />
               </button>