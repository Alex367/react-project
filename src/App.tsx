import { routePatterns } from "@/config/routes";
import { useEffect } from "react";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import { SnackbarProvider } from "notistack";
import HomePage from "./page/common/HomePage";
import OwnerDashboardPage from "./page/employee/owner/OwnerDashboardPage";
import ErrorPage from "./page/common/ErrorPage";
import CourierDashboardPage from "./page/employee/courier/CourierDashboardPage";
import AdminDashboardPage from "./page/employee/admin/AdminDashboardPage";
import NotFoundPage from "./page/common/NotFoundPage";
import AdminItemsPage from "./page/employee/admin/AdminItemsPage";
import Properties from "@/config/properties";
import { HeroUIProvider } from "@heroui/react";
import ClientAccountPage from "./page/client/ClientAccountPage";
import AdminOrderDetailPage from "./page/employee/admin/AdminOrderDetailPage";
import AdminSettingsPage from "./page/employee/admin/AdminSettingsPage";
import AdminCouriersPage from "./page/employee/admin/AdminCouriersPage";
import CartPage from "./page/common/CartPage";
import ItemDetailPage from "./page/common/ItemDetailPage";
import ClientCheckoutPage from "./page/client/ClientCheckoutPage";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { DateProvider } from "./context/DataContextProvider";
import { AuthProvider } from "./context/AuthContextProvider";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import SessionWatcher from "./components/auth/SessionWatcher";
import AdminOrdersPage from "./page/employee/admin/AdminOrdersPage";
import AdminUnpaidOrdersPage from "./page/employee/admin/AdminUnpaidOrdersPage";
import AdminFinancePage from "./page/employee/admin/AdminFinancePage";
import GlobalPreReserveWarning from "./components/cart/GlobalPreReserveWarning";
import { PreReserveProvider } from "./context/PreReserveProvider";
import { CartProvider } from "./context/CartContextProvider";
import AdminItemDetailPage from "./page/employee/admin/AdminItemDetailPage";
import ScrollToTop from "./components/layout/ScrollToTop";
import SupportPage from "./page/common/SupportPage";
import { ConfirmedPlanProvider } from "./context/ConfirmedPlanContextProvider";
import ClientOrderPage from "./page/client/ClientOrderPage";
import { APIProvider } from "@vis.gl/react-google-maps";
import AppToast from "./components/ui/toast";
import { LoginRateLimitContextProvider } from "./context/LoginRateLimitContextProvider";
import { RegistrationRateLimitContextProvider } from "./context/RegistrationRateLimitContextProvider";
import { ChatRateLimitContextProvider } from "./context/ChatRateLimitContextProvider";
import { SessionExpiredGate } from "./components/auth/SessionExpiredGate";
import { SessionExpiredContextProvider } from "./context/SessionExpiredContextProvider";

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            staleTime: 0,
        },
    },
});

function App() {
    useEffect(() => {
        document.title = `${Properties.merchant.name}`;
    }, []);

    return (
        <APIProvider apiKey={Properties.googleMaps.apiKey ?? ""}>
            <QueryClientProvider client={queryClient}>
                <ReactQueryDevtools initialIsOpen={false} buttonPosition="bottom-left" position="left" />
                <AuthProvider>
                    {/* en-GB so every HeroUI date input reads day/month/year. */}
                    <HeroUIProvider locale="en-GB">
                        <SessionExpiredContextProvider>
                            <SessionExpiredGate />
                            <LoginRateLimitContextProvider>
                                <RegistrationRateLimitContextProvider>
                                    <ChatRateLimitContextProvider>
                                        <ConfirmedPlanProvider>
                                            <DateProvider>
                                                <CartProvider>
                                                    <PreReserveProvider>
                                                        <GlobalPreReserveWarning />
                                                        <main>
                                                            <SnackbarProvider
                                                                maxSnack={1}
                                                                classes={{
                                                                    containerRoot: "snackbar-position",
                                                                    root: "snackbar-width",
                                                                }}
                                                                Components={{
                                                                    default: AppToast,
                                                                    success: AppToast,
                                                                    error: AppToast,
                                                                    warning: AppToast,
                                                                    info: AppToast,
                                                                }}
                                                            >
                                                                <Router>
                                                                    <ScrollToTop />
                                                                    <SessionWatcher />
                                                                    <Routes>
                                                                        {/* Client */}
                                                                        <Route
                                                                            path={routePatterns.home}
                                                                            element={<HomePage />}
                                                                        />

                                                                        <Route
                                                                            path={routePatterns.itemDetail}
                                                                            element={<ItemDetailPage />}
                                                                        />

                                                                        <Route
                                                                            element={
                                                                                <ProtectedRoute
                                                                                    allowedRoles={["CLIENT"]}
                                                                                />
                                                                            }
                                                                        >
                                                                            <Route
                                                                                path={routePatterns.cart}
                                                                                element={<CartPage />}
                                                                            />
                                                                        </Route>

                                                                        <Route
                                                                            path={routePatterns.support}
                                                                            element={<SupportPage />}
                                                                        />

                                                                        <Route
                                                                            element={
                                                                                <ProtectedRoute
                                                                                    allowedRoles={["CLIENT"]}
                                                                                />
                                                                            }
                                                                        >
                                                                            <Route
                                                                                path={routePatterns.clientCheckout}
                                                                                element={<ClientCheckoutPage />}
                                                                            />
                                                                        </Route>

                                                                        <Route
                                                                            element={
                                                                                <ProtectedRoute
                                                                                    allowedRoles={["CLIENT"]}
                                                                                />
                                                                            }
                                                                        >
                                                                            <Route
                                                                                path={routePatterns.clientAccount}
                                                                                element={<ClientAccountPage />}
                                                                            />
                                                                        </Route>

                                                                        <Route
                                                                            element={
                                                                                <ProtectedRoute
                                                                                    allowedRoles={["CLIENT"]}
                                                                                />
                                                                            }
                                                                        >
                                                                            <Route
                                                                                path={routePatterns.clientOrder}
                                                                                element={<ClientOrderPage />}
                                                                            />
                                                                        </Route>

                                                                        {/* Owner */}
                                                                        <Route
                                                                            element={
                                                                                <ProtectedRoute
                                                                                    allowedRoles={["OWNER"]}
                                                                                />
                                                                            }
                                                                        >
                                                                            <Route
                                                                                path={
                                                                                    routePatterns.employeeOwnerDashboard
                                                                                }
                                                                                element={<OwnerDashboardPage />}
                                                                            />
                                                                            <Route
                                                                                path={
                                                                                    routePatterns.employeeAdminFinance
                                                                                }
                                                                                element={<AdminFinancePage />}
                                                                            />
                                                                        </Route>

                                                                        {/* Admin */}
                                                                        <Route
                                                                            element={
                                                                                <ProtectedRoute
                                                                                    allowedRoles={["ADMIN", "OWNER"]}
                                                                                />
                                                                            }
                                                                        >
                                                                            <Route
                                                                                path={
                                                                                    routePatterns.employeeAdminDashboard
                                                                                }
                                                                                element={<AdminDashboardPage />}
                                                                            />
                                                                        </Route>

                                                                        <Route
                                                                            element={
                                                                                <ProtectedRoute
                                                                                    allowedRoles={["ADMIN", "OWNER"]}
                                                                                />
                                                                            }
                                                                        >
                                                                            <Route
                                                                                path={routePatterns.employeeAdminItems}
                                                                                element={<AdminItemsPage />}
                                                                            />
                                                                        </Route>

                                                                        <Route
                                                                            element={
                                                                                <ProtectedRoute
                                                                                    allowedRoles={["ADMIN", "OWNER"]}
                                                                                />
                                                                            }
                                                                        >
                                                                            <Route
                                                                                path={routePatterns.employeeAdminOrders}
                                                                                element={<AdminOrdersPage />}
                                                                            />
                                                                            <Route
                                                                                path={
                                                                                    routePatterns.employeeAdminUnpaidOrders
                                                                                }
                                                                                element={<AdminUnpaidOrdersPage />}
                                                                            />
                                                                        </Route>

                                                                        <Route
                                                                            element={
                                                                                <ProtectedRoute
                                                                                    allowedRoles={["ADMIN", "OWNER"]}
                                                                                />
                                                                            }
                                                                        >
                                                                            <Route
                                                                                path={
                                                                                    routePatterns.employeeAdminItemDetail
                                                                                }
                                                                                element={<AdminItemDetailPage />}
                                                                            />
                                                                        </Route>

                                                                        <Route
                                                                            element={
                                                                                <ProtectedRoute
                                                                                    allowedRoles={["ADMIN", "OWNER"]}
                                                                                />
                                                                            }
                                                                        >
                                                                            <Route
                                                                                path={
                                                                                    routePatterns.employeeAdminOrderDetail
                                                                                }
                                                                                element={<AdminOrderDetailPage />}
                                                                            />
                                                                        </Route>

                                                                        <Route
                                                                            element={
                                                                                <ProtectedRoute
                                                                                    allowedRoles={["ADMIN", "OWNER"]}
                                                                                />
                                                                            }
                                                                        >
                                                                            <Route
                                                                                path={
                                                                                    routePatterns.employeeAdminSettings
                                                                                }
                                                                                element={<AdminSettingsPage />}
                                                                            />
                                                                        </Route>

                                                                        <Route
                                                                            element={
                                                                                <ProtectedRoute
                                                                                    allowedRoles={["ADMIN", "OWNER"]}
                                                                                />
                                                                            }
                                                                        >
                                                                            <Route
                                                                                path={
                                                                                    routePatterns.employeeAdminCouriers
                                                                                }
                                                                                element={<AdminCouriersPage />}
                                                                            />
                                                                        </Route>

                                                                        {/* Courier */}
                                                                        <Route
                                                                            element={
                                                                                <ProtectedRoute
                                                                                    allowedRoles={["COURIER"]}
                                                                                />
                                                                            }
                                                                        >
                                                                            <Route
                                                                                path={
                                                                                    routePatterns.employeeCourierDashboard
                                                                                }
                                                                                element={<CourierDashboardPage />}
                                                                            />
                                                                        </Route>

                                                                        {/* Utils */}
                                                                        <Route
                                                                            path={routePatterns.error}
                                                                            element={<ErrorPage />}
                                                                        />

                                                                        <Route path={"*"} element={<NotFoundPage />} />
                                                                    </Routes>
                                                                </Router>
                                                            </SnackbarProvider>
                                                        </main>
                                                    </PreReserveProvider>
                                                </CartProvider>
                                            </DateProvider>
                                        </ConfirmedPlanProvider>
                                    </ChatRateLimitContextProvider>
                                </RegistrationRateLimitContextProvider>
                            </LoginRateLimitContextProvider>
                        </SessionExpiredContextProvider>
                    </HeroUIProvider>
                </AuthProvider>
            </QueryClientProvider>
        </APIProvider>
    );
}

export default App;
