@@ .. @@
 import React from 'react';
 import { Link, useLocation } from 'react-router-dom';
 import {
   LayoutDashboard,
   Building2,
   FileText,
   User,
   CheckCircle,
+  Crown,
 } from 'lucide-react';
 
 const navigation = [
   { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
   { name: 'Obras', href: '/obras', icon: Building2 },
   { name: 'Obras Finalizadas', href: '/obras-finalizadas', icon: CheckCircle },
   { name: 'Documentos', href: '/documents', icon: FileText },
+  { name: 'Assinatura', href: '/subscription', icon: Crown },
   { name: 'Perfil', href: '/profile', icon: User },
 ];