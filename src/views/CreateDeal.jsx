import React, { useState } from "react";
import { PublicKey, SystemProgram, SYSVAR_RENT_PUBKEY } from "@solana/web3.js";
import { TOKEN_PROGRAM_ID, getAssociatedTokenAddress } from "@solana/spl-token";
import * as anchor from "@coral-xyz/anchor";
import { useEscrowProgram } from "../hooks/useEscrowProgram";

// Your Devnet USDC Mint
const USDC_MINT = new PublicKey("9REsi7ZhAMzaM45WB2xWbJ5nvQJ9D71S4tQNixPYRzop");

export default function CreateDeal({ onCreated, addToast }) {
  const { program, wallet } = useEscrowProgram();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ title: "", amount: "", seller: "", mediator: "" });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!wallet) return addToast("Please connect your Phantom wallet first!", "error");
    if (!program) return addToast("Smart contract not loaded yet.", "error");

    setLoading(true);
    try {
      // 1. Format the data for the blockchain
      const sellerPubkey = new PublicKey(form.seller);
      const mediatorPubkey = new PublicKey(form.mediator);
      // USDC has 6 decimal places, so $10.50 is actually 10500000 on the blockchain
      const amountInDecimals = new anchor.BN(parseFloat(form.amount) * 1000000); 
      
      // Generate a unique ID for this specific deal (using the current timestamp)
      const dealId = new anchor.BN(Math.floor(Date.now() / 1000));

      // 2. Ask Solana to derive the unique PDA address for this escrow
      const [escrowPda] = PublicKey.findProgramAddressSync(
        [
          Buffer.from("escrow"), 
          wallet.publicKey.toBuffer(), 
          dealId.toArrayLike(Buffer, "le", 8)
        ],
        program.programId
      );

      // 3. Derive the Vault PDA (Using the EXACT seeds from your Rust struct!)
      const [vaultPda] = PublicKey.findProgramAddressSync(
        [
          Buffer.from("vault"), 
          wallet.publicKey.toBuffer(), 
          dealId.toArrayLike(Buffer, "le", 8)
        ],
        program.programId
      );

      // 4. Find where the Buyer's (your) USDC is currently sitting
      const buyerUsdcAta = await getAssociatedTokenAddress(USDC_MINT, wallet.publicKey);

      // Set a timeout for the deal (e.g., 7 days in seconds)
      const timeoutSeconds = new anchor.BN(7 * 24 * 60 * 60);

      addToast("Approve the transaction in your wallet...", "info");

      // 5. FIRE THE TRANSACTION TO THE BLOCKCHAIN!
      // Notice how dealId, amount, timeout, and mediator are all passed as arguments here
      const tx = await program.methods
        .initializeEscrow(dealId, amountInDecimals, timeoutSeconds, mediatorPubkey)
        .accounts({
          buyer: wallet.publicKey,
          seller: sellerPubkey,
          escrowAccount: escrowPda,
          vault: vaultPda,
          buyerTokenAccount: buyerUsdcAta,
          mint: USDC_MINT,
          tokenProgram: TOKEN_PROGRAM_ID,
          systemProgram: SystemProgram.programId,
          rent: SYSVAR_RENT_PUBKEY,
        })
        .rpc();
      addToast("Deal securely created on the blockchain!", "success");
      
      // 5. Update the UI to show the new deal
      onCreated({
        id: dealId.toString(),
        title: form.title,
        amount: form.amount,
        seller: form.seller,
        mediator: form.mediator,
        status: "Active",
        escrowAddress: escrowPda.toString(),
        txHash: tx
      });
      
  } catch (err) {
      console.error("--- TRANSACTION FAILED ---");
      console.error(err);
      
      // This will automatically pull the Solana logs out of the error and print them!
      if (err.logs) {
        console.error("📜 SOLANA LOGS:");
        err.logs.forEach(log => console.error(log));
      } else if (err.simulationResponse && err.simulationResponse.logs) {
        console.error("📜 SIMULATION LOGS:");
        err.simulationResponse.logs.forEach(log => console.error(log));
      }
      addToast("Transaction failed. Check console for details.", "error");
    } finally {
      setLoading(false);
    } // <-- Adds the closing brace for finally
  }; // <-- Adds the closing brace for handleSubmit

  return (
    <div className="card">
      <h2 className="card-title">Create New Escrow</h2>
      <p className="card-sub">Lock funds securely on-chain. They will only be released when you confirm receipt.</p>
      
      <form onSubmit={handleSubmit}>
        <div className="field">
          <label>Deal Title</label>
          <input required placeholder="e.g. Website Redesign" value={form.title} onChange={e => setForm({...form, title: e.target.value})} />
        </div>
        
        <div className="field">
          <label>Amount (USDC)</label>
          <input required type="number" step="0.01" min="0" placeholder="100.00" value={form.amount} onChange={e => setForm({...form, amount: e.target.value})} />
        </div>

        <div className="field">
          <label>Seller Wallet Address</label>
          <input required className="mono" placeholder="Paste Solana address..." value={form.seller} onChange={e => setForm({...form, seller: e.target.value})} />
        </div>

        <div className="field">
          <label>Mediator Wallet Address</label>
          <input required className="mono" placeholder="Paste Solana address..." value={form.mediator} onChange={e => setForm({...form, mediator: e.target.value})} />
        </div>

        <button type="submit" className="btn btn-primary btn-full" disabled={loading} style={{marginTop: 12}}>
          {loading ? <div className="spinner" /> : "Deposit & Lock Funds"}
        </button>
      </form>
    </div>
  );
}