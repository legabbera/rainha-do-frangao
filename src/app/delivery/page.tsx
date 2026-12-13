"use client";

import React, { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { DeliveryRecord, DriverProfile } from "@/types";
import {
  CheckCircle2,
  DollarSign,
  KeyRound,
  LogOut,
  MapPin,
  MessageCircle,
  Navigation,
  Plus,
  Truck,
  UserCheck
} from "lucide-react";

type SafeDriver = Omit<DriverProfile, "password">;

export default function DeliveryPage() {
  const [tab, setTab] = useState<"gestao" | "entregador">("gestao");
  const [deliveries, setDeliveries] = useState<DeliveryRecord[]>([]);
  const [drivers, setDrivers] = useState<SafeDriver[]>([]);
  const [loggedDriver, setLoggedDriver] = useState<SafeDriver | null>(null);
  const [toast, setToast] = useState("");

  // Login Entregador
  const [loginEmail, setLoginEmail] = useState("carlos@rainhadofrangao.com.br");
  const [loginPassword, setLoginPassword] = useState("1234");
  const [loginError, setLoginError] = useState("");

  // Cadastro Entregador
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newVehicle, setNewVehicle] = useState("");
  const [newPassword, setNewPassword] = useState("1234");

  async function loadData(driverId?: string) {
    const url = driverId ? `/api/deliveries?driverId=${driverId}` : "/api/deliveries";
    const res = await fetch(url).then((r) => r.json());
    setDeliveries(res.deliveries || []);
    setDrivers(res.drivers || []);
  }

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("tab") === "entregador") setTab("entregador");
    }
    loadData();
  }, []);

  function notify(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  }

  async function handleDriverLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError("");
    const res = await fetch("/api/deliveries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "login_driver",
        email: loginEmail,
        password: loginPassword
      })
    }).then((r) => r.json());

    if (!res.ok) {
      setLoginError(res.error || "Credenciais inválidas");
      return;
    }
    setLoggedDriver(res.driver);
    loadData(res.driver.id);
    notify(`Bem-vindo, ${res.driver.name}!`);
  }

  async function handleCreateDriver(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/deliveries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newName,
        email: newEmail,
        phone: newPhone,
        vehicle: newVehicle,
        password: newPassword
      })
    });
    setNewName("");
    setNewEmail("");
    setNewPhone("");
    setNewVehicle("");
    notify("Entregador cadastrado com login e senha!");
    loadData();
  }

  async function updateDelivery(id: string, payload: Record<string, unknown>, msg: string) {
    await fetch("/api/deliveries", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...payload })
    });
    notify(msg);
    loadData(tab === "entregador" ? loggedDriver?.id : undefined);
  }

  return (
    <AppShell
      title="Delivery & Entregadores"
      subtitle="Atribuição de pedidos pela loja + Área exclusiva do entregador protegida por login e senha"
    >
      {toast && (
        <div className="mb-4 rounded-xl border border-emerald-500/30 bg-emerald-500/15 px-4 py-2.5 text-sm text-emerald-800">
          {toast}
        </div>
      )}

      {/* Switch de Abas */}
      <div className="flex gap-2 mb-6">
        <button
          onClick={() => {
            setTab("gestao");
            loadData();
          }}
          className={`px-4 py-2 rounded-xl text-sm font-medium border transition ${
            tab === "gestao"
              ? "bg-amber-500 text-stone-950 border-amber-400"
              : "bg-white text-stone-600 border-amber-300"
          }`}
        >
          Gestão de Entregas (Loja)
        </button>
        <button
          onClick={() => {
            setTab("entregador");
            if (loggedDriver) loadData(loggedDriver.id);
          }}
          className={`px-4 py-2 rounded-xl text-sm font-medium border transition inline-flex items-center gap-2 ${
            tab === "entregador"
              ? "bg-amber-500 text-stone-950 border-amber-400"
              : "bg-white text-stone-600 border-amber-300"
          }`}
        >
          <KeyRound className="h-4 w-4" />
          Painel do Entregador (Login)
        </button>
      </div>

      {tab === "gestao" ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Lista de Entregas */}
          <div className="lg:col-span-2 space-y-4">
            {deliveries.map((del) => (
              <div key={del.id} className="card-royal p-5 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-red-600">#{del.order_number}</span>
                      <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-500/15 text-red-700">
                        {del.status.replaceAll("_", " ")}
                      </span>
                    </div>
                    <h3 className="font-semibold text-stone-900 mt-1">{del.customer_name}</h3>
                    <p className="text-xs text-stone-400 flex items-center gap-1 mt-0.5">
                      <MapPin className="h-3.5 w-3.5 text-red-600" />
                      {del.customer_address} — {del.neighborhood}
                    </p>
                  </div>
                  <div className="text-right text-xs">
                    <p className="font-mono font-bold text-red-700">
                      {del.payment_status === "pago"
                        ? "JÁ PAGO"
                        : `COBRAR R$ ${del.amount_to_collect.toFixed(2)}`}
                    </p>
                    {del.change_for && (
                      <p className="text-orange-700">Troco p/ R$ {del.change_for.toFixed(2)}</p>
                    )}
                  </div>
                </div>

                <p className="text-xs text-stone-600 bg-amber-50/70 p-2.5 rounded-xl border border-amber-200/70">
                  {del.items_summary}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <select
                    value={del.driver_id || ""}
                    onChange={(e) =>
                      e.target.value &&
                      updateDelivery(
                        del.id,
                        { driver_id: e.target.value },
                        "Entregador atribuído com sucesso!"
                      )
                    }
                    className="input-royal text-xs w-auto"
                  >
                    <option value="">Selecionar entregador...</option>
                    {drivers.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name} ({d.vehicle})
                      </option>
                    ))}
                  </select>

                  {del.status !== "entregue" && (
                    <button
                      onClick={() =>
                        updateDelivery(
                          del.id,
                          { status: "entregue" },
                          `Pedido #${del.order_number} entregue! Agradecimento disparado.`
                        )
                      }
                      className="btn-gold text-xs py-1.5"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Confirmar Entrega
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Cadastro de Entregadores */}
          <div className="space-y-4">
            <form onSubmit={handleCreateDriver} className="card-royal p-5 space-y-3">
              <h2 className="font-semibold text-stone-900 flex items-center gap-2 text-sm">
                <Plus className="h-4 w-4 text-red-600" />
                Cadastrar Entregador
              </h2>
              <input
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Nome completo"
                className="input-royal text-xs"
              />
              <input
                required
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="E-mail de login"
                className="input-royal text-xs"
              />
              <input
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
                placeholder="WhatsApp"
                className="input-royal text-xs"
              />
              <input
                value={newVehicle}
                onChange={(e) => setNewVehicle(e.target.value)}
                placeholder="Moto / Placa"
                className="input-royal text-xs"
              />
              <input
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Senha de acesso"
                className="input-royal text-xs font-mono"
              />
              <button type="submit" className="btn-gold w-full text-xs">
                Criar Acesso do Entregador
              </button>
            </form>

            <div className="card-royal p-5 space-y-2">
              <h3 className="text-xs font-semibold uppercase text-stone-400">Equipe Ativa</h3>
              {drivers.map((d) => (
                <div key={d.id} className="p-2.5 rounded-xl bg-amber-50/70 border border-amber-200/70 text-xs">
                  <p className="font-medium text-stone-900">{d.name}</p>
                  <p className="text-stone-400">{d.email}</p>
                  <p className="text-red-600/90 mt-0.5">{d.deliveredToday} entregas hoje</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : !loggedDriver ? (
        /* Tela de Login do Entregador */
        <form onSubmit={handleDriverLogin} className="card-royal max-w-md mx-auto p-6 sm:p-8 space-y-5">
          <div className="flex flex-col items-center text-center space-y-2">
            <img
              src="/logo.png"
              alt="Rainha do Frangão"
              className="w-40 h-auto object-contain drop-shadow-md"
            />
            <span className="inline-flex items-center gap-1.5 rounded-full bg-red-100 border border-red-200 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-red-800">
              <Truck className="h-3.5 w-3.5" />
              Entregas • Delivery
            </span>
            <p className="text-xs text-stone-500">
              Faça login no seu celular para ver suas entregas, confirmar pagamentos e dar baixa
            </p>
          </div>

          {loginError && (
            <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl p-2.5 text-center">
              {loginError}
            </p>
          )}

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">Login (E-mail)</label>
              <input
                required
                type="email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="seuemail@rainhadofrangao.com.br"
                className="input-royal"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">Senha</label>
              <input
                required
                type="password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Digite sua senha"
                className="input-royal"
              />
            </div>
          </div>

          <button type="submit" className="btn-red w-full py-3">
            Entrar em Entregas / Delivery
          </button>
          <p className="text-[11px] text-center text-stone-500">
            Acesso demo: <span className="font-mono font-semibold text-red-700">carlos@rainhadofrangao.com.br</span> • Senha:{" "}
            <span className="font-mono font-semibold text-red-700">1234</span>
          </p>
        </form>
      ) : (
        /* Painel Logado do Entregador */
        <div className="space-y-4">
          <div className="card-royal p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <UserCheck className="h-5 w-5 text-emerald-400" />
              <div>
                <p className="font-semibold text-stone-900">{loggedDriver.name}</p>
                <p className="text-xs text-stone-400">{loggedDriver.vehicle}</p>
              </div>
            </div>
            <button
              onClick={() => {
                setLoggedDriver(null);
                loadData();
              }}
              className="btn-outline text-xs py-1.5"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sair
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {deliveries.map((del) => (
              <div key={del.id} className="card-royal p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-lg font-bold text-red-600">#{del.order_number}</span>
                  <span
                    className={`text-xs px-2.5 py-0.5 rounded-full font-semibold ${
                      del.payment_status === "pago"
                        ? "bg-emerald-500/20 text-emerald-700"
                        : "bg-orange-500/20 text-orange-700"
                    }`}
                  >
                    {del.payment_status === "pago"
                      ? "PAGO ONLINE"
                      : `COBRAR R$ ${del.amount_to_collect.toFixed(2)}`}
                  </span>
                </div>

                <div>
                  <h3 className="font-semibold text-stone-900">{del.customer_name}</h3>
                  <p className="text-sm text-stone-600 mt-0.5">
                    {del.customer_address} — {del.neighborhood}
                  </p>
                  {del.notes && <p className="text-xs text-red-700 mt-1">Obs: {del.notes}</p>}
                  {del.change_for && (
                    <p className="text-xs text-orange-700 font-semibold mt-1">
                      Levar troco para R$ {del.change_for.toFixed(2)}
                    </p>
                  )}
                </div>

                <p className="text-xs text-stone-400 bg-amber-50/70 p-2.5 rounded-xl">{del.items_summary}</p>

                <div className="flex flex-wrap gap-2 pt-1">
                  <a
                    href={`https://wa.me/${del.customer_phone}`}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-outline text-xs py-2"
                  >
                    <MessageCircle className="h-3.5 w-3.5 text-emerald-400" />
                    WhatsApp
                  </a>
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                      `${del.customer_address} ${del.neighborhood}`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-outline text-xs py-2"
                  >
                    <Navigation className="h-3.5 w-3.5 text-red-600" />
                    Mapa
                  </a>

                  {del.payment_status !== "pago" && del.status !== "entregue" && (
                    <button
                      onClick={() =>
                        updateDelivery(
                          del.id,
                          { action: "confirm_payment" },
                          `Pagamento do pedido #${del.order_number} confirmado como RECEBIDO!`
                        )
                      }
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 transition"
                    >
                      <DollarSign className="h-3.5 w-3.5" />
                      Confirmar Pgto Recebido
                    </button>
                  )}

                  {del.status !== "saiu_para_entrega" && del.status !== "entregue" && (
                    <button
                      onClick={() =>
                        updateDelivery(
                          del.id,
                          { driver_id: loggedDriver.id, status: "saiu_para_entrega" },
                          `Pedido #${del.order_number} marcado como Saiu para Entrega!`
                        )
                      }
                      className="btn-gold text-xs py-2 ml-auto"
                    >
                      Saiu para Entrega
                    </button>
                  )}

                  {del.status === "saiu_para_entrega" && (
                    <button
                      onClick={() =>
                        updateDelivery(
                          del.id,
                          { driver_id: loggedDriver.id, status: "entregue" },
                          `Entrega #${del.order_number} concluída! Agradecimento enviado ao cliente.`
                        )
                      }
                      className="btn-gold text-xs py-2 ml-auto"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Dar Baixa (Entregue)
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </AppShell>
  );
}

