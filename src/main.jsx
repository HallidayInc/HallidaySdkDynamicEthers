import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { DynamicContextProvider, overrideNetworkRpcUrl } from '@dynamic-labs/sdk-react-core'
import { EthereumWalletConnectors } from '@dynamic-labs/ethereum'
import { HallidayPaymentsProvider } from '@halliday-sdk/payments/react'
import './index.css'
import App from './App.jsx'

const DYNAMIC_ENVIRONMENT_ID = import.meta.env.VITE_DYNAMIC_ENVIRONMENT_ID
const HALLIDAY_API_KEY = import.meta.env.VITE_HALLIDAY_API_KEY

if (
  !DYNAMIC_ENVIRONMENT_ID ||
  !HALLIDAY_API_KEY ||
  DYNAMIC_ENVIRONMENT_ID === '_your_dynamic_environment_id_here_' ||
  HALLIDAY_API_KEY === '_your_api_key_here_'
) {
  alert('Error: Missing API keys. See .env file.')
}

// Native ETH and USDC on Base
const outputs = ['base:0x', 'base:0x833589fcd6edb6e08f4c7c32d4f71b54bda02913']

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <DynamicContextProvider
      settings={{
        environmentId: DYNAMIC_ENVIRONMENT_ID,
        walletConnectors: [EthereumWalletConnectors],
        overrides: {
          evmNetworks: (networks) =>
            overrideNetworkRpcUrl(networks, {
              8453: ['https://mainnet.base.org'],
            }),
        },
      }}
    >
      <HallidayPaymentsProvider apiKey={HALLIDAY_API_KEY} deposit={{ outputs }}>
        <App />
      </HallidayPaymentsProvider>
    </DynamicContextProvider>
  </StrictMode>,
)
