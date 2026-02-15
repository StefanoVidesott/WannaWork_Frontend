import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '../stores/auth';

import LoginView from '../views/LoginView.vue';
import SelectionView from '../views/register/SelectionView.vue';
import RegisterStudent from '../views/register/RegisterStudent.vue';
import RegisterEmployer from '../views/register/RegisterEmployer.vue';
import PrivacyPolicyView from '../views/PrivacyPolicyView.vue';
import VerifyEmailView from '../views/auth/VerifyEmailView.vue';

import EmployerDashboard from '../views/employer/EmployerDashboard.vue';
import CreateOffer from '../views/employer/CreateOffer.vue';
import EditOffer from '../views/employer/EditOffer.vue';
import OfferCandidates from '../views/employer/OfferCandidates.vue';
import CandidateProfile from '../views/employer/CandidateProfile.vue';

import StudentDashboard from '../views/student/StudentDashboard.vue'; 
import OfferDetail from '../views/student/OfferDetail.vue';
import AvailabilityProfile from '../views/student/AvailabilityProfile.vue';
import ApplicationsList from '../views/student/ApplicationsList.vue';

import NotFoundView from '../views/NotFoundView.vue';

const routes = [
    { path: '/', component: LoginView },
    { path: '/register', component: SelectionView },
    { path: '/register/student', component: RegisterStudent },
    { path: '/register/employer', component: RegisterEmployer },
    { path: '/privacy-policy', component: PrivacyPolicyView },
    { path: '/verify-email', component: VerifyEmailView },
    
    { 
        path: '/dashboard/student',  
        component: StudentDashboard,
        meta: { requiresAuth: true, role: 'Student' } 
    },
    { 
        path: '/dashboard/student/profile', 
        component: AvailabilityProfile, 
        meta: { requiresAuth: true, role: 'Student' } 
    },
    { 
        path: '/dashboard/student/applications', 
        component: ApplicationsList, 
        meta: { requiresAuth: true, role: 'Student' } 
    },
    { 
        path: '/dashboard/student/offer/:id', 
        component: OfferDetail, 
        name: 'OfferDetail', 
        meta: { requiresAuth: true, role: 'Student' } 
    },
    
    { 
        path: '/dashboard/employer', 
        component: EmployerDashboard, 
        meta: { requiresAuth: true, role: 'Employer' } 
    },
    { 
        path: '/dashboard/employer/offers/create',  
        component: CreateOffer,  
        meta: { requiresAuth: true, role: 'Employer' }  
    },
    { 
        path: '/dashboard/employer/offers/:id/edit', 
        component: EditOffer, 
        meta: { requiresAuth: true, role: 'Employer' } 
    },
    { 
        path: '/dashboard/employer/offers/:id/candidates', 
        component: OfferCandidates, 
        name: 'OfferCandidates',
        meta: { requiresAuth: true, role: 'Employer' } 
    },
    { 
        path: '/dashboard/candidate/:id', 
        component: CandidateProfile, 
        name: 'CandidateProfile',
        meta: { requiresAuth: true, role: 'Employer' } 
    },

    { 
        path: '/:pathMatch(.*)*', 
        name: 'NotFound',
        component: NotFoundView 
    }
];

const router = createRouter({
    history: createWebHistory(),
    routes,
    scrollBehavior(to, from, savedPosition) {
        if (savedPosition) return savedPosition;
        return { top: 0 };
    }
});

router.beforeEach((to, from, next) => {
    const authStore = useAuthStore();
    const isAuthenticated = !!authStore.token;
    const userRole = authStore.user?.userType;

    if (to.meta.requiresAuth && !isAuthenticated) {
        return next('/');
    }

    if (to.meta.role && to.meta.role !== userRole) {
        if (userRole === 'Student') return next('/dashboard/student');
        if (userRole === 'Employer') return next('/dashboard/employer');
        return next('/');
    }

    next();
});

export default router;