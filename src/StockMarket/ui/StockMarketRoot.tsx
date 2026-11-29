import React from "react";

import { InfoAndPurchases } from "./InfoAndPurchases";
import { StockTickers } from "./StockTickers";

import { IStockMarket } from "../IStockMarket";

import { Player } from "@player";
import { useCycleRerender } from "../../ui/React/hooks";
import { Router } from "../../ui/Router";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";

interface IProps {
  stockMarket: IStockMarket;
  showBackButton: boolean;
}

/** Root React component for the Stock Market UI */
export function StockMarketRoot(props: IProps): React.ReactElement {
  const rerender = useCycleRerender();
  return (
    <Container disableGutters maxWidth="lg" sx={{ mx: 0 }}>
      {props.showBackButton && <Button onClick={() => Router.back()}>Return to World</Button>}
      <InfoAndPurchases rerender={rerender} />
      {Player.hasWseAccount && <StockTickers stockMarket={props.stockMarket} />}
    </Container>
  );
}
