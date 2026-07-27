import { useEffect } from 'react'
import { useDynamicContext, useIsLoggedIn } from '@dynamic-labs/sdk-react-core'
import { isEthereumWallet } from '@dynamic-labs/ethereum'
import { getSigner } from '@dynamic-labs/ethers-v6'
import { useHallidayPayments } from '@halliday-sdk/payments/react'
import { connectSigner } from '@halliday-sdk/payments/ethers'

function HallidayEventLogger() {
  const { instance } = useHallidayPayments()

  useEffect(() => {
    const offStatus = instance.on('status', (s) => console.log(`status: ${s.type}`))
    const offError = instance.on('error', (e) => console.log(`error (${e.source}): ${e.message}`))
    const offClose = instance.on('close', () => console.log('widget closed'))

    return () => {
      offStatus()
      offError()
      offClose()
    }
  }, [instance])

  return null
}

export default function App() {
  const { sdkHasLoaded, primaryWallet, setShowAuthFlow, handleLogOut } = useDynamicContext()
  const isLoggedIn = useIsLoggedIn()
  const { openDeposit, openWithdrawal, openActivity, updateWallets, isReady } =
    useHallidayPayments()

  const connected = isLoggedIn && primaryWallet && isEthereumWallet(primaryWallet)
  const enabled = connected && isReady

  const connect = () => {
    if (isLoggedIn) handleLogOut()
    else setShowAuthFlow(true)
  }

  useEffect(() => {
    if (!connected) return

    const owner = connectSigner(async () => {
      await primaryWallet.connector.switchNetwork({ networkChainId: 8453 })
      return getSigner(primaryWallet)
    })

    updateWallets({
      owner,
      deposit: { funders: [owner], destinationAddress: primaryWallet.address },
      withdrawal: { funder: owner },
    })
  }, [connected, primaryWallet, updateWallets])

  if (!sdkHasLoaded) return <div>Loading...</div>

  return (
    <div className="halliday-container">
      <HallidayEventLogger />
      <h1>Halliday SDK Dynamic Ethers Example</h1>
      <button onClick={connect}>{isLoggedIn ? 'Disconnect' : 'Connect wallet'}</button>
      <button disabled={!enabled} onClick={openDeposit}>
        Deposit with Halliday
      </button>
      <button disabled={!enabled} onClick={openWithdrawal}>
        Withdraw
      </button>
      <button disabled={!enabled} onClick={openActivity}>
        Activity
      </button>
    </div>
  )
}
