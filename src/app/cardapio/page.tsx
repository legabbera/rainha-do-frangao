"use client";

import React, { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { DeliveryFee, DeliveryFeeType, MenuItem } from "@/types";
import { ImagePlus, Pause, Play, Plus, Trash2, Truck } from "lucide-react";

async function compressImage(file: File): Promise<File> {
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const maxWidth = 900;
      const scale = Math.min(1, maxWidth / img.width);
      const canvas = document.createElement("canvas");
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
      const ctx = canvas.getContext("2d");
      ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
      canvas.toBlob(
        (blob) => {
          URL.revokeObjectURL(url);
          if (blob) {
            resolve(new File([blob], file.name.replace(/\.[^.]+$/, ".webp"), { type: "image/webp" }));
          } else {
            resolve(file);
          }
        },
        "image/webp",
        0.78
      );
    };
    img.onerror = () => resolve(file);
    img.src = url;
  });
}

export default function CardapioPage() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [fees, setFees] = useState<DeliveryFee[]>([]);
  const [uploading, setUploading] = useState(false);
  const [toast, setToast] = useState("");

  // Form Produto
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Frangos Assados");
  const [price, setPrice] = useState("");
  const [imageUrl, setImageUrl] = useState("");

  // Form Taxa
  const [feeName, setFeeName] = useState("");
  const [feeType, setFeeType] = useState<DeliveryFeeType>("neighborhood");
  const [feeRule, setFeeRule] = useState("");
  const [feeValue, setFeeValue] = useState("");

  async function loadMenu() {
    const res = await fetch("/api/menu").then((r) => r.json());
    setItems(res.items || []);
    setFees(res.deliveryFees || []);
  }

  useEffect(() => {
    loadMenu();
  }, []);

  function notify(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const rawFile = e.target.files?.[0];
    if (!rawFile) return;
    setUploading(true);
    try {
      const optimized = await compressImage(rawFile);
      const fd = new FormData();
      fd.append("file", optimized);
      const res = await fetch("/api/upload", { method: "POST", body: fd }).then((r) => r.json());
      if (res.ok && res.url) {
        setImageUrl(res.url);
        notify(`Imagem otimizada e salva (${res.storage})!`);
      }
    } finally {
      setUploading(false);
    }
  }

  async function addItem(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/menu", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, description, category, price: Number(price), image_url: imageUrl })
    });
    setName("");
    setDescription("");
    setPrice("");
    setImageUrl("");
    notify("Item adicionado ao cardápio!");
    loadMenu();
  }

  async function toggleAvailable(item: MenuItem) {
    await fetch("/api/menu", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: item.id, available: !item.available })
    });
    loadMenu();
  }

  async function removeItem(id: string) {
    await fetch(`/api/menu?id=${id}`, { method: "DELETE" });
    notify("Item removido.");
    loadMenu();
  }

  async function addFee(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/menu", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        entity: "delivery_fee",
        name: feeName,
        fee_type: feeType,
        region_or_rule: feeRule,
        fee: Number(feeValue)
      })
    });
    setFeeName("");
    setFeeRule("");
    setFeeValue("");
    notify("Taxa de entrega cadastrada!");
    loadMenu();
  }

  async function removeFee(id: string) {
    await fetch(`/api/menu?id=${id}&entity=delivery_fee`, { method: "DELETE" });
    loadMenu();
  }

  return (
    <AppShell
      title="Cardápio com Preços"
      subtitle="CRUD de produtos com upload de imagem otimizada para WhatsApp + Taxas de Entrega"
    >
      {toast && (
        <div className="mb-4 rounded-xl border border-emerald-500/30 bg-emerald-500/15 px-4 py-2.5 text-sm text-emerald-200">
          {toast}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Formulário Novo Item */}
        <form onSubmit={addItem} className="card-royal p-5 space-y-3 h-fit">
          <h2 className="font-semibold text-amber-100 flex items-center gap-2">
            <Plus className="h-4 w-4 text-amber-400" />
            Novo Item do Cardápio
          </h2>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nome do produto (ex: Frango Recheado)"
            className="input-royal"
          />
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Descrição apetitosa para o WhatsApp"
            className="input-royal"
          />
          <div className="grid grid-cols-2 gap-2">
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="input-royal">
              <option>Frangos Assados</option>
              <option>Carnes & Cortes</option>
              <option>Acompanhamentos</option>
              <option>Bebidas</option>
              <option>Combos</option>
            </select>
            <input
              required
              type="number"
              step="0.01"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="Preço (R$)"
              className="input-royal font-mono"
            />
          </div>

          <div className="space-y-2">
            <label className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-amber-500/35 bg-[#14100E] p-3 text-xs text-amber-300 cursor-pointer hover:bg-amber-500/10">
              <ImagePlus className="h-4 w-4" />
              <span>{uploading ? "Otimizando e enviando..." : "Upload de Imagem (compressão WebP)"}</span>
              <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
            </label>
            <input
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="Ou cole a URL pública da imagem"
              className="input-royal text-xs"
            />
            {imageUrl && (
              <img
                src={imageUrl}
                alt="Preview"
                className="w-full h-32 object-cover rounded-xl border border-amber-500/20"
              />
            )}
          </div>

          <button type="submit" disabled={uploading} className="btn-gold w-full">
            Salvar no Cardápio
          </button>
        </form>

        {/* Lista de Itens */}
        <div className="lg:col-span-2 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {items.map((item) => (
              <div
                key={item.id}
                className={`card-royal overflow-hidden flex flex-col ${!item.available ? "opacity-60" : ""}`}
              >
                {item.image_url && (
                  <img src={item.image_url} alt={item.name} className="h-36 w-full object-cover" />
                )}
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[11px] text-amber-400 font-medium">{item.category}</span>
                      <span className="font-mono font-bold text-amber-300">
                        R$ {item.price.toFixed(2)}
                      </span>
                    </div>
                    <h3 className="font-semibold text-amber-100 mt-0.5">{item.name}</h3>
                    <p className="text-xs text-stone-400 mt-1 line-clamp-2">{item.description}</p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-amber-500/10">
                    <button
                      onClick={() => toggleAvailable(item)}
                      className="text-xs inline-flex items-center gap-1.5 text-stone-300 hover:text-amber-300"
                    >
                      {item.available ? (
                        <>
                          <Pause className="h-3.5 w-3.5 text-amber-400" /> Pausar
                        </>
                      ) : (
                        <>
                          <Play className="h-3.5 w-3.5 text-emerald-400" /> Ativar
                        </>
                      )}
                    </button>
                    <button
                      onClick={() => removeItem(item.id)}
                      className="text-xs text-red-400 hover:text-red-300 inline-flex items-center gap-1"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Excluir
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Taxas de Entrega */}
          <div className="card-royal p-5 space-y-4">
            <h2 className="font-semibold text-amber-100 flex items-center gap-2">
              <Truck className="h-4 w-4 text-amber-400" />
              Taxas de Entrega & Retirada
            </h2>

            <form onSubmit={addFee} className="grid grid-cols-1 sm:grid-cols-4 gap-2">
              <input
                required
                value={feeName}
                onChange={(e) => setFeeName(e.target.value)}
                placeholder="Nome (ex: Bairro Sul)"
                className="input-royal text-xs"
              />
              <select
                value={feeType}
                onChange={(e) => setFeeType(e.target.value as DeliveryFeeType)}
                className="input-royal text-xs"
              >
                <option value="neighborhood">Por Bairro</option>
                <option value="fixed">Taxa Fixa</option>
                <option value="distance">Faixa de Distância</option>
                <option value="pickup">Retirada no Balcão</option>
              </select>
              <input
                value={feeRule}
                onChange={(e) => setFeeRule(e.target.value)}
                placeholder="Região / Regra"
                className="input-royal text-xs"
              />
              <div className="flex gap-2">
                <input
                  required
                  type="number"
                  step="0.01"
                  value={feeValue}
                  onChange={(e) => setFeeValue(e.target.value)}
                  placeholder="R$"
                  className="input-royal text-xs font-mono"
                />
                <button type="submit" className="btn-gold text-xs px-3">
                  +
                </button>
              </div>
            </form>

            <div className="divide-y divide-amber-500/10">
              {fees.map((f) => (
                <div key={f.id} className="py-2.5 flex items-center justify-between text-sm">
                  <div>
                    <p className="font-medium text-amber-100">{f.name}</p>
                    <p className="text-xs text-stone-400">{f.region_or_rule}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-semibold text-amber-300">
                      {f.fee === 0 ? "Grátis" : `R$ ${f.fee.toFixed(2)}`}
                    </span>
                    <button onClick={() => removeFee(f.id)} className="text-red-400 hover:text-red-300">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
