import { useMemo } from "react";
import { useAnchorWallet, useConnection } from "@solana/wallet-adapter-react";
import { AnchorProvider, Program } from "@coral-xyz/anchor";
import { PublicKey } from "@solana/web3.js";

import idl from "../idl/trustless_handshake.json"; 

// Paste your actual deployed Program ID right here inside the quotes!
// (I've put a placeholder here so your app doesn't crash in the meantime)
const MY_PROGRAM_ID = "2bpMKRggT1V2XExN2dXjjDhf67bBxZDnCnGNLqaVPWYw"; 

export function useEscrowProgram() {
  const { connection } = useConnection();
  const wallet = useAnchorWallet(); 

  // We wrap everything in a safe try/catch block inside useMemo
  const { program, provider } = useMemo(() => {
    if (!wallet) return { program: null, provider: null };

    const anchorProvider = new AnchorProvider(connection, wallet, {
      preflightCommitment: "confirmed",
    });

    try {
      // 1. Try to find the address in the IDL, otherwise use the hardcoded one
      const addressString = idl.address || (idl.metadata && idl.metadata.address) || MY_PROGRAM_ID;
      
      // 2. Safely create the PublicKey
      const PROGRAM_ID = new PublicKey(addressString);
      
      // 3. Initialize the program
      const anchorProgram = new Program(idl, PROGRAM_ID, anchorProvider);
      
      return { program: anchorProgram, provider: anchorProvider };
    } catch (err) {
      console.error("Failed to initialize Program. Is the Program ID valid?", err);
      return { program: null, provider: anchorProvider };
    }
  }, [connection, wallet]);

  return { program, provider, wallet, connection };
}